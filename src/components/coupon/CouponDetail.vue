<template>
  <div class="coupon-in-page">
    <!-- 標題區 -->
    <div class="titarea">
      <mu-icon value="arrow_back" size="36" @click="$emit('go-back')"></mu-icon>
      <h1> {{ coupon.name }} </h1>
    </div>
    <!-- 優惠碼：引擎券多數不需要優惠碼，有碼才顯示 -->
    <div class="couponarea" v-if="coupon.code">
      <span> 優惠券: </span>
      <div class="coupon_code" @click="copyToClipboard">
        <p>
          <!-- 折扣碼:  -->
          <span ref="couponCode"> {{ coupon.code }} </span>
        </p>
        <img src="../../asset/icon/copy.svg" alt="icon">
      </div>
    </div>

    <!-- 資訊欄（全部是引擎產生的文字） -->
    <ul class="discount_detail">
      <!-- 優惠內容 -->
      <li>
        <span>優惠:</span>
        <p>{{ coupon.benefitText }}</p>
      </li>
      <!-- 有效期限 -->
      <li>
        <span>有效期限:</span>
        <p>{{ coupon.validUntilText || '無期限' }}</p>
      </li>
      <!-- 狀態 -->
      <li>
        <span>狀態:</span>
        <p>{{ statusLabel }}</p>
      </li>
      <!-- 使用門檻 -->
      <li v-if="coupon.thresholdText">
        <span>使用門檻:</span>
        <p>{{ coupon.thresholdText }}</p>
      </li>
      <!-- 可使用次數 -->
      <li v-if="typeof coupon.timesLeft === 'number' && coupon.timesLeft > 1">
        <span>可使用次數:</span>
        <p>{{ coupon.timesLeft }} 次</p>
      </li>
      <!-- 適用產品 -->
      <li>
        <span>適用產品:</span>
      </li>
      <div class="product-list" v-if="coupon.scopeText">
        <span>{{ coupon.scopeText }}</span>
      </div>
      <div v-else>
        <span>該優惠券無適用產品</span>
      </div>
    </ul>

    <!-- 複製提示 -->
    <div class="notice-area">
      <div class="notice-ui"><!-- 沒有navbar時加.noNavbar -->
        <span class="notice" v-if="isCopyToClipboard"> 已複製到剪貼簿 </span>
      </div>
    </div>

  </div>

</template>

<script>
/*
 * 程式目標與流程說明
 * ==================
 * 優惠券詳情：顯示一張引擎券（/shop/coupon/list 回傳的項目，欄位同引擎 /api/coupons/wallet）。
 * 文字（benefitText、validUntilText、thresholdText、scopeText、statusText）由引擎產生，前端照印、不計算折扣與日期。
 * 引擎券沒有推薦課程（產品包）與使用規則資料，所以不顯示推薦課程輪播與使用規則。
 * 只有可使用（USABLE）的券能點進來；有優惠碼時可點擊複製。
 */
export default {
  name: "CouponDetail",

  props: {
    coupon: {
      type: Object,
      required: true
    }
  },

  data() {
    return {
      isCopyToClipboard: false
    };
  },

  computed: {
    // 引擎的 statusText 在 USABLE 時為 null：顯示「可使用」，即將到期（expiringSoon）顯示「即將到期」
    statusLabel() {
      if (this.coupon.statusText) return this.coupon.statusText
      return this.coupon.expiringSoon ? '即將到期' : '可使用'
    }
  },

  methods: {
    copyToClipboard() {
      navigator.clipboard.writeText(this.$refs.couponCode.textContent.trim())
      this.isCopyToClipboard = true
      setTimeout(function () {
        this.isCopyToClipboard = false
      }.bind(this), 1000)
    }

  }

}
</script>
<style lang="less" scoped>
// 優惠券內頁
.coupon-in-page {
  position: relative;
  height: 100%;
  max-width: 600px;
  margin: auto;
}

// 標題區
.titarea {
  position: relative;
  margin: 16px 0px;
}

.titarea > i {
  position: absolute;
  color: var(--deepGreyColor);
  left: 0;
  top: 50%;
  font-size: 20px !important;
  width: 24px !important;
  height: 24px !important;
  border: 2px var(--deepGreyColor) solid;
  border-radius: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translateY(-50%);
}

.titarea h1 {
  margin: auto;
  text-align: center;
  padding: 0px 32px;
  font-size: 20px;
  color: var(--blueColor);
}

// 優惠碼
.couponarea {
  position: relative;
}

.couponarea > span {
  font-size: 16px;
  font-weight: 500;
  color: var(--deepGreyColor);
}

.coupon_code {
  margin: 12px 0px;
  display: flex;
  justify-content: space-between;
}

.coupon_code > p {
  margin: 0;
  width: calc(100% - 40px);
  height: 36px;
  background-color: var(--whiteColor);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.coupon_code > img {
  width: 36px;
  height: 36px;
  padding: 6px;
  background-color: var(--deepGreyColor);
  border-radius: 4px;
}

// 折扣碼
.coupon_code > p span {
  color: var(--orangeColor);
  font-weight: bold;
  font-size: 14px;
}

.coupon_code > p i {
  width: 36px;
  height: 36px;
  color: var(--deepWhiteColor);
  font-size: 24px;
  background-color: var(--deepGreyColor);
}

// 複製提示
.notice-area{
  width: 100%;
  height: calc(100vh - 164px);
  position: fixed;
  left: 0;
  top: 66px;
  pointer-events: none;
}
.notice-ui {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  background-color: #fff;
  border-radius: 50px;
  opacity: 0.8;
}
// 沒有navbar
.notice-ui.noNavbar { 
}

span.notice {
  display: block;
  padding: 8px 16px;
  color: #333;
}

// 資訊欄
ul.discount_detail {
  list-style: none;
  padding: 0;
  margin: 6px 0px 32px;
}

ul.discount_detail > li {
  display: flex;
  padding: 12px 0px;
  color: var(--deepGreyColor);
  font-size: 16px;
  padding-left: 20px;
  position: relative;
}

// 藍點
ul.discount_detail > li::before {
  content: "";
  width: 10px;
  height: 10px;
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  background-color: var(--blueColor);
  border-radius: 50%;
}

// 延伸線
ul.discount_detail > li::after {
  content: "";
  width: 1px;
  height: 16px;
  position: absolute;
  left: 4px;
  bottom: 0;
  transform: translateY(50%);
  background-color: var(--greyColor);
}

ul.discount_detail > li:last-of-type::after {
  content: unset;
}

ul.discount_detail > li span {
  min-width: 40px;
}
ul.discount_detail > li:nth-of-type(4) span,ul.discount_detail:nth-of-type(5) > li span{
  min-width: 72px;
}

ul.discount_detail > li p {
  margin: 0;
  font-weight: bold;
  margin-left: 8px;
}
.product-list{
  margin-left: 16px;
  display: flex;
  flex-direction: column;
}
  .product-list > span{
    color: var(--deepGreyColor);
    font-size: 16px;
    font-weight: 700;
  } 

</style>
