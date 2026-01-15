// pages/result/result.ts
Page({
  data: {
    oriImg: '',
    procImg: '',
    algoName: '',
    time: '0',
    sliderValue: 100, // Percentage 0-100
    imgW: 0,
    imgH: 0,
    displayW: 0,
    displayH: 0
  },

  onLoad(options: any) {
    console.log('Result Page Loaded - Style Updated v3');
    const w = parseInt(options.w) || 224;
    const h = parseInt(options.h) || 224;
    
    // Calculate display size (fit to roughly 650rpx width)
    const factor = 650 / w;
    const displayW = 650;
    const displayH = h * factor;

    this.setData({
      oriImg: decodeURIComponent(options.ori || ''),
      procImg: decodeURIComponent(options.proc || ''),
      time: options.time || '0',
      algoName: options.algo || 'Correction',
      imgW: w,
      imgH: h,
      displayW,
      displayH
    });
  },

  // Touch handling for slider
  onTouchStart(e: any) {
    this.updateSlider(e);
  },

  onTouchMove(e: any) {
    this.updateSlider(e);
  },

  onTouchEnd(e: any) {
    // Optional: Snap effect or analytics
  },

  updateSlider(e: any) {
    const touchX = e.touches[0].clientX;
    const query = wx.createSelectorQuery();
    query.select('.comparison-container').boundingClientRect((rect) => {
      if (rect) {
        let percentage = ((touchX - rect.left) / rect.width) * 100;
        // Clamp between 0 and 100
        percentage = Math.max(0, Math.min(100, percentage));
        this.setData({ sliderValue: percentage });
      }
    }).exec();
  },

  goBack() {
    wx.navigateBack();
  },

  saveImage() {
    wx.saveImageToPhotosAlbum({
      filePath: this.data.procImg,
      success: () => {
        wx.showToast({ title: 'Saved!', icon: 'success' });
      },
      fail: (err) => {
        // Checking for auth denial
        if (err.errMsg.indexOf('auth') > -1) {
          wx.showModal({
            title: 'Permission Required',
            content: 'Please allow access to save photos.',
            success: (res) => {
              if (res.confirm) wx.openSetting();
            }
          });
        } else {
          wx.showToast({ title: 'Failed to save', icon: 'none' });
        }
      }
    });
  }
});
