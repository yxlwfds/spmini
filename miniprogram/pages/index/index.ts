// index.ts
interface IPageData {
  demoImages: string[];
  isUserImg: boolean[];
  nextReplaceIdx: number;
  currentSelectIdx: number;
  selectedImg: string;
  algorithms: string[];
  selectedAlgorithm: string;
  isProcessing: boolean;
}

Page({
  data: {
    demoImages: [
      'https://img.yzcdn.cn/vant/cat.jpeg',
      'https://img.yzcdn.cn/vant/apple-1.jpg',
      'https://img.yzcdn.cn/vant/apple-2.jpg',
      'https://img.yzcdn.cn/vant/apple-3.jpg'
    ],
    isUserImg: [false, false, false, false],
    nextReplaceIdx: 0,
    currentSelectIdx: 0,
    selectedImg: 'https://img.yzcdn.cn/vant/cat.jpeg',
    algorithms: ['Shades of Gray', 'White Patch', 'Gray-World', 'Gray-Edge', 'Gamut Mapping'],
    selectedAlgorithm: 'Shades of Gray',
    isProcessing: false
  } as IPageData,

  // 选择 Demo 库中的图片
  selectDemo(e: any) {
    const idx = e.currentTarget.dataset.index;
    this.setData({
      currentSelectIdx: idx,
      selectedImg: this.data.demoImages[idx]
    });
  },

  // 算法滑动选择
  onAlgoChange(e: any) {
    const idx = e.detail.current;
    this.setData({ selectedAlgorithm: this.data.algorithms[idx] });
  },

  // 拍照或选图
  showActionSheet() {
    wx.showActionSheet({
      itemList: ['Choose from Album', 'Take Photo'],
      success: (res) => {
        const source = res.tapIndex === 0 ? 'album' : 'camera';
        this.doChooseImg(source as 'album' | 'camera');
      }
    });
  },

  doChooseImg(source: 'album' | 'camera') {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: [source],
      success: (res) => {
        const path = res.tempFiles[0].tempFilePath;
        let { demoImages, isUserImg, nextReplaceIdx } = this.data;
        
        // 依次替代 Demo 库中的图片
        demoImages[nextReplaceIdx] = path;
        isUserImg[nextReplaceIdx] = true;
        const nextIdx = (nextReplaceIdx + 1) % 4;

        this.setData({
          demoImages, isUserImg,
          nextReplaceIdx: nextIdx,
          selectedImg: path,
          currentSelectIdx: nextReplaceIdx
        });
      }
    });
  },

  // 核心计算逻辑：统一处理五种传统算法
  processImage() {
    if (!this.data.selectedImg || this.data.isProcessing) return;
    this.setData({ isProcessing: true });
    wx.showLoading({ title: 'Processing...', mask: true });

    const startTime = Date.now();

    const selectedImg = this.data.selectedImg;
    const MAX_SIDE = 224;

    wx.getImageInfo({
      src: selectedImg,
      success: (info) => {
        const maxSide = Math.max(info.width, info.height) || 1;
        const scale = MAX_SIDE / maxSide;
        const targetW = Math.max(1, Math.round(info.width * scale));
        const targetH = Math.max(1, Math.round(info.height * scale));

        const query = wx.createSelectorQuery();
        query.select('#algoCanvas').fields({ node: true }).exec((res) => {
          if (!res[0]) {
            wx.hideLoading();
            this.setData({ isProcessing: false });
            wx.showToast({ title: 'Canvas not found', icon: 'none' });
            return;
          }
          
          const canvas = res[0].node;
          const ctx = canvas.getContext('2d');
          canvas.width = targetW; canvas.height = targetH;

          const img = canvas.createImage();
          img.src = selectedImg;
          
          img.onload = () => {
            ctx.drawImage(img, 0, 0, targetW, targetH);
            const imageData = ctx.getImageData(0, 0, targetW, targetH);
            const data = imageData.data;
            const algo = this.data.selectedAlgorithm;

        let g = [1, 1, 1]; // R, G, B 增益
        
        // 分支处理不同算法逻辑
        if (algo === 'White Patch') {
          let max = [0, 0, 0];
          for (let i = 0; i < data.length; i += 4) {
            max[0] = Math.max(max[0], data[i]);
            max[1] = Math.max(max[1], data[i+1]);
            max[2] = Math.max(max[2], data[i+2]);
          }
          const avgMax = (max[0] + max[1] + max[2]) / 3;
          // Avoid division by zero
          g = [
            max[0] ? avgMax/max[0] : 1,
            max[1] ? avgMax/max[1] : 1,
            max[2] ? avgMax/max[2] : 1
          ];
        } else if (algo === 'Gray-World') {
          let sum = [0, 0, 0];
          for (let i = 0; i < data.length; i += 4) {
            sum[0] += data[i]; sum[1] += data[i+1]; sum[2] += data[i+2];
          }
          const n = data.length / 4;
          const avg = [sum[0]/n, sum[1]/n, sum[2]/n];
          const gray = (avg[0] + avg[1] + avg[2]) / 3;
          g = [
            avg[0] ? gray/avg[0] : 1,
            avg[1] ? gray/avg[1] : 1,
            avg[2] ? gray/avg[2] : 1
          ];
        } else {
          // 默认为 Shades of Gray (p=6)
          const p = 6;
          let s = [0, 0, 0];
          for (let i = 0; i < data.length; i += 4) {
            s[0] += Math.pow(data[i], p); s[1] += Math.pow(data[i+1], p); s[2] += Math.pow(data[i+2], p);
          }
          const n = data.length / 4;
          const est = [Math.pow(s[0]/n, 1/p), Math.pow(s[1]/n, 1/p), Math.pow(s[2]/n, 1/p)];
          const target = (est[0] + est[1] + est[2]) / 3;
          g = [target/(est[0]||1), target/(est[1]||1), target/(est[2]||1)];
        }

        // 应用增益并导出图片
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.min(255, data[i] * g[0]); 
          data[i+1] = Math.min(255, data[i+1] * g[1]); 
          data[i+2] = Math.min(255, data[i+2] * g[2]);
        }
        ctx.putImageData(imageData, 0, 0);

            wx.canvasToTempFilePath({
              canvas,
              destWidth: targetW, destHeight: targetH,
              success: (resFile) => {
                const duration = Date.now() - startTime; // Use local variable from closure
                wx.hideLoading();
                this.setData({ isProcessing: false });
                // 跳转至对比页
                wx.navigateTo({
                  url: `/pages/result/result?ori=${encodeURIComponent(selectedImg)}&proc=${encodeURIComponent(resFile.tempFilePath)}&algo=${algo}&w=${targetW}&h=${targetH}&time=${duration}`
                });
              },
              fail: (err) => {
                 wx.hideLoading();
                 this.setData({ isProcessing: false });
                 wx.showToast({ title: 'Export failed', icon: 'none' });
                 console.error(err);
              }
            });
          };
          
          img.onerror = (err) => {
            wx.hideLoading();
            this.setData({ isProcessing: false });
            wx.showToast({ title: 'Load image failed', icon: 'none' });
            console.error(err);
          }
        });
      },
      fail: (err) => {
        wx.hideLoading();
        this.setData({ isProcessing: false });
        wx.showToast({ title: 'Get image info failed', icon: 'none' });
        console.error(err);
      }
    });
  }
});
