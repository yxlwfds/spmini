App({
  onLaunch: function () {
    wx.login({
      success: function (res) {
        console.log(res.code);
      }
    });
  },
  globalData: {
    userInfo: null
  }
});
