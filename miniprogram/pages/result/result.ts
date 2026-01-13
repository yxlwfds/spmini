// pages/result/result.ts
Page({
  data: {
    oriImg: '',
    procImg: '',
    algoName: '',
    sliderValue: 50, // Percentage 0-100
  },

  onLoad(options: any) {
    this.setData({
      oriImg: decodeURIComponent(options.ori || ''),
      procImg: decodeURIComponent(options.proc || ''),
      algoName: options.algo || 'Correction'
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
