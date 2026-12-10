<template>
  <div class="coupon_page" v-if="isInitial">
    {{ checkSelectedStatus }}
    <div v-if="!isClickCouponDetail">
      <!-- 標題區 -->
      <div class="account_title">
        <h1> 優惠券專區 </h1>
      </div>

      <!-- 取券失敗（後端 400／503）：顯示錯誤，不當成沒有券 -->
      <div class="no-coupon coupon-error" v-if="couponError">
        {{ couponError }}
      </div>

      <template v-else>
        <!-- 頁籤（依引擎狀態分組） -->
        <div class="coupon_status">
          <mu-button v-for="tab in tabs" :key="tab.key"
                     @click="select = tab.key"
                     :class="{selected: select === tab.key}"
                     round>{{ tab.label }}
          </mu-button>
        </div>

        <!-- 優惠券清單 -->
        <div v-if="currentCoupons.length > 0">
          <div class="coupon-list">
            <div v-for="coupon in currentCoupons" :key="coupon.couponId">
              <!-- 只有 USABLE 可點進詳情；其餘（尚未開始、已使用、已過期、已失效）灰階並蓋上引擎的狀態字 -->
              <div class="coupon-card"
                   :class="{disable: coupon.status !== 'USABLE'}"
                   :data-status="coupon.statusText || ''"
                   @click="coupon.status === 'USABLE' && passIdToCouponDetail(coupon.couponId)">
                <div class="coupon-card-in">
                  <!-- 左側優惠內容 -->
                  <div class="coupon-card-left">
                    <div class="coupon-discount-block">
                      <div class="coupon-discount-block-in">
                        <mu-paper class="coupon-discount">{{ coupon.benefitText }}</mu-paper>
                      </div>
                    </div>
                  </div>
                  <!-- 右側內容 -->
                  <div class="coupon-card-right">
                    <div class="coupon-card-block" :class="{'close-deadline': coupon.status === 'USABLE' && coupon.expiringSoon}">
                      <mu-paper>
                        <!-- 優惠標題 -->
                        <div class="coupon_tit">
                          <p> {{ coupon.name }} </p>
                          <!-- 已失效的券效期未必已過，不顯示效期；說明改放在卡片下方（不在灰色遮罩內） -->
                          <div class="coupon_date" v-if="!coupon.statusNote">有效期限：{{ coupon.validUntilText || '無期限' }}</div>
                          <div class="coupon_date" v-if="coupon.thresholdText">使用門檻：{{ coupon.thresholdText }}</div>
                        </div>
                        <!-- 折扣碼區塊：引擎券多數不需要優惠碼，有碼才顯示 -->
                        <div class="coupon_code">
                          <template v-if="coupon.code">優惠折扣碼</template>
                          <div class="coupon-code-in">
                            <div class="code" v-if="coupon.code">
                              {{ coupon.code }}
                            </div>
                            <div class="code-placeholder" v-else></div>
                            <mu-button class="btn" color="orange" v-if="coupon.status === 'USABLE'">查看詳情</mu-button>
                          </div>
                        </div>
                      </mu-paper>
                    </div>
                  </div>
                </div>
              </div>
              <!-- 引擎的失效說明放在卡片外，避免被遮罩蓋住而看不清楚 -->
              <p class="coupon-status-note" v-if="coupon.statusNote">{{ coupon.statusNote }}</p>
            </div>
          </div>
        </div>
        <div class="no-coupon" v-else>
          目前無優惠券
        </div>
      </template>
    </div>
    <CouponDetail v-if="isClickCouponDetail"
                  @go-back="isClickCouponDetail = false"
                  :coupon="clickedCoupon">
    </CouponDetail>
  </div>
</template>

<script>
/*
 * 程式目標與流程說明
 * ==================
 * LINE 優惠券專區：顯示目前選定學生（路由 studentCard）的引擎券。
 * 券由 Profile 進頁時逐位學生呼叫 /shop/coupon/list?studentCard= 取回並掛在 students[i].coupons（取券失敗則 students[i].couponError 有訊息）。
 * 頁籤依引擎 status 分組（coupon-service.js groupWalletCoupons）：可使用／已使用／已失效；
 * 卡片文字（優惠內容、效期、門檻、狀態、說明）全用引擎產生的字串，前端不計算折扣與日期。
 */
import CouponDetail from "@/components/coupon/CouponDetail"
import couponService from "@/service/coupon-service"
import {mapState} from "vuex";

export default {
  name: "Coupons",
  mixins: [couponService],
  components: {CouponDetail},

  data() {
    return {
      select: 'available',
      isClickCouponDetail: false,
      isInitial: false,
      clickedCoupon: {}, // 點擊該coupon 查看詳細資訊
      coupons: [], // 目前學生的所有coupon
      couponError: '', // 取券失敗訊息
      groups: {available: [], used: [], invalid: []},
      tabs: [
        {key: 'available', label: '可使用'},
        {key: 'used', label: '已使用'},
        {key: 'invalid', label: '已失效'}
      ]
    }
  },

  created() {
    const currentStudentCard = this.getCurrentStudentCard
    const filterCoupons = this.students.filter(student => student.studentCard === currentStudentCard)

    if (filterCoupons.length > 0) {
      this.coupons = filterCoupons[0].coupons || []
      this.couponError = filterCoupons[0].couponError || ''
    }
    this.groups = this.groupWalletCoupons(this.coupons)

    this.isInitial = true
  },

  methods: {
    passIdToCouponDetail(id) {
      this.isClickCouponDetail = true
      this.clickedCoupon = this.coupons.find(coupon => coupon.couponId === id)
    }

  },

  computed: {
    currentCoupons() {
      return this.groups[this.select] || []
    },
    checkSelectedStatus() {
      const currentStudentCard = this.getCurrentStudentCard
      const filterCoupons = this.students.filter(student => student.studentCard === currentStudentCard)
      if (filterCoupons.length <= 0) {
        alert(this.errorMessage)
        this.$emit('reset-to-account-binding')
      }
    },
    getCurrentStudentCard() {
      return this.$route.params.studentCard
    },
    ...mapState('common', ['students']),
    ...mapState('accountManagement', ['errorMessage'])
  }
}
</script>
<style lang="less" scoped>
.coupon_page {

}

// 標題
.account_title {
  position: relative;
  margin: 16px 0px;

  h1 {
    margin: auto;
    text-align: center;
    padding: 0px 32px;
    font-size: 20px;
    color: #0D6CBE;
  }
}

// 頁籤
.coupon_status {
  display: flex;
  margin: 0px 0px 16px 0px;
  justify-content: center;
}

.coupon_status > button {
  box-shadow: unset;
  background-color: #DBDBDB;
  color: #fff;
  margin: 0px 4px;
}

/*調整顏色的部分*/
.selected {
  background-color: #0D6CBE !important;
}


// 優惠券清單
.coupon-list {
  margin: 10px auto;
  max-width: 600px;
}

// 優惠券
.coupon-card {
  // margin-top: 10px;
  margin: 10px 0px;
  width: 100%;
  // border: 1px solid #333;
}

// 無法點擊樣式
.coupon-card.disable {
  pointer-events: none;
  filter: grayscale(1);
  opacity: 0.5;
  position: relative;
  z-index: 1;
}

.coupon-card.disable::before {
  // 狀態字由引擎提供（statusText：尚未開始／已使用／已過期／已失效）
  content: attr(data-status);
  position: absolute;
  color: #fff;
  font-size: 2.25rem;
  font-weight: bold;
  text-shadow: 0 0 10px #00000050;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 5;
  min-width: 144px;
}

.coupon-card.disable::after {
  content: "";
  width: 100%;
  height: 100%;
  background-color: #DBDBDB;
  position: absolute;
  top: 0;
  opacity: 0.6;
  z-index: 2;
}

.coupon-card-in {
  display: flex;
}

// 左側折數
.coupon-card-left {
  background-color: #0D6CBE;
  flex: 1;
  min-width: 132px;
  max-width: 160px;
  position: relative;
  z-index: 3;
}

.coupon-card-left::before, .coupon-card-left::after {
  content: "";
  border-right: 10px solid transparent;
  border-left: 10px solid transparent;
  position: absolute;
  right: 0;
  transform: translateX(50%);
}

.coupon-card-left::before {
  border-top: 10px solid #fafafa;
  top: 0;
}

.coupon-card-left::after {
  border-bottom: 10px solid #fafafa;
  bottom: 0;
}

.coupon-discount-block {
  display: flex;
  align-content: center;
  justify-content: center;
  height: 100%;
  width: 100%;
  position: relative;
}

.coupon-discount-block::after {
  content: "";
  width: 50%;
  height: 50%;
  display: block;
  background-image: url(../../asset/coupon_logo.svg);
  background-size: cover;
  position: absolute;
  bottom: 0;
  right: 0;
  opacity: 0.1;
}

.coupon-discount-block-in {
  display: flex;
  justify-content: center;
  align-items: center;
}

.coupon-discount {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  // 引擎的優惠內容是一句話（如「折 100 元」「打 9 折」），字級縮小、可換行
  font-size: 1.25rem;
  line-height: 1.4;
  text-align: center;
  padding: 12px 8px;
  font-weight: bold;
  color: #fff;
  width: 150px;
  background-color: unset;

  span {
    font-size: 1rem;
  }
}

.coupon-discount::after {
  // content: "折";
  display: block;
  margin: 0px 0px 8px 4px;
  font-size: 1rem;
}

// 右側內容
.coupon-card-right {
  flex: 3;
  // box-shadow: 4px 4px 2px 0px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
}

.coupon-card-right::after {
  content: "";
  width: calc(100% - 15px);
  height: 100%;
  position: absolute;
  bottom: 0;
  right: 0;
  box-shadow: 2px 4px 4px 0px rgba(0, 0, 0, 0.1);
  z-index: -1;
}

.coupon-card-block {
  display: flex;
}

// 即將過期
.close-deadline {
  // border: 3px solid red;
  position: relative;
}

.close-deadline::after {
  position: absolute;
  top: -4px;
  right: 20px;
  content: "即將到期";
  width: 84px;
  height: 28px;
  background-color: #D20000;
  font-size: 12px;
  color: #fff;
  z-index: 2;
  box-shadow: 0 2px 2px 0 rgba(0, 0, 0, 0.2);
  border-radius: 0 0 5px 5px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mu-paper {
  width: 100%;
  padding: 15px;
}

// 優惠標題
.coupon_tit {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  font-size: 12px;
  color: #A8A8A8;
}

.coupon_tit > p {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #0D6CBE;
  padding-bottom: 4px;
  margin-bottom: 4px;
  position: relative;
}

.coupon_tit > p::before {
  content: "";
  display: block;
  width: 60px;
  height: 2px;
  background-color: #0D6CBE;
  position: absolute;
  bottom: 0;
  left: 0;
}

// 優惠日期
.coupon_date {
  display: inline-flex;
  align-items: center;
}

.coupon_date > p {
  margin: unset;
}

// 折扣碼區塊
.coupon_code {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  font-size: 12px;
  color: #A8A8A8;
  margin-top: 12px;
}

.coupon-code-in {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  // border: 1px #333 solid;
}

.coupon-code-in .code {
  width: 100%;
  height: 32px;
  text-align: left;
  font-size: 14px;
  padding: 0px 4px;
  display: flex;
  align-items: center;
  color: #A8A8A8;
  background-color: #F5F5F5;
}

.coupon-code-in .code-placeholder {
  flex: 1;
}

.coupon-code-in .btn {
  width: 52px;
  height: 32px;
  margin-left: 8px;
  box-shadow: unset;
  border-radius: unset;
}

// 失效說明（卡片下方，不受遮罩影響）
.coupon-status-note {
  margin: -2px 0 12px;
  padding: 8px 12px;
  font-size: 14px;
  line-height: 1.5;
  color: #555;
  background-color: #F5F5F5;
  border-left: 3px solid #A8A8A8;
  text-align: left;
}

// 沒有優惠券
.no-coupon {
  color: var(--deepGreyColor);
  font-weight: 600;
  font-size: 1.25rem;
}

@media screen and(max-width: 425px) {
  .coupon-list {
    margin: -20px 0px;
  }

  .coupon-card {
    margin: 32px 0px;
  }

  // 卡片上下間距 32px，說明貼回上一張卡片下緣
  .coupon-status-note {
    margin: -24px 0 32px;
  }

  .coupon-card-in {
    flex-direction: column;
    position: relative;
  }

  .coupon-card-in::after {
    // border: 1px #333 solid;
    // content: "";
    // width: 100%;
    // height: 80px;
    // position: absolute;
    // top: 0;
    // right: 0;
    // box-shadow: 4px 4px 2px 0px rgba(0, 0, 0, 0.1);
  }

  // 左側折數
  .coupon-card-left {
    max-width: unset;
    z-index: 3;
  }

  .coupon-card-left::before, .coupon-card-left::after {
    border-top: 8px solid transparent;
    border-bottom: 8px solid transparent;
    top: unset;
    bottom: 0;
    transform: translate(0%, 50%);
  }

  .coupon-card-left::before {
    border-left: 8px solid #fafafa;
    left: 0;
    right: unset;
  }

  .coupon-card-left::after {
    border-right: 8px solid #fafafa;
    right: 0;
    left: unset;
  }

  // 右側內容
  .coupon-card-right {
  }

  .coupon-card-right::after {
    // content: unset;
    width: 100%;
    height: calc(100% - 15px);
    bottom: 0;
    top: unset;
  }

  .close-deadline::after {
    width: 84px;
    height: 28px;
    top: 16px;
    right: -6px;
    border-radius: 5px 0px 0px 5px;
  }
}
</style>
