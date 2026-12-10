/*
 * 程式目標與流程說明
 * ==================
 * 要解決的問題（卡 1008703）：
 *   LINE 優惠券專區原本逐位學生呼叫 shop-bg `/shop/coupon/list?studentCard=`，新優惠券引擎上線後這支只回空陣列，
 *   會員一律看到「目前無優惠券」。改成一次呼叫 shop-bg `/shop/coupon/line-wallet?lineUserId=`，
 *   取回這個 LINE 帳號下每位綁定學生的引擎券（每張券的欄位與引擎 `/api/coupons/wallet` 相同）。
 *
 * 核心功能模組：
 *   1. searchLineWalletWithLineUser  一次取回 LINE 帳號下所有學生的券；失敗（400／503／網路）回錯誤訊息，不當成「沒有券」
 *   2. claimLineFriendCoupon         綁定成功後呼叫 `/shop/coupon/list?studentCard=…&from=line@` 觸發 LINE 好友券發放，
 *                                    回傳 `X-Coupon-Claim` 標頭（issued＝這次新發出；pending＝引擎暫時無法發券，稍後自動補發）
 *   3. groupWalletCoupons            依引擎的 status 分頁籤（不在前端算日期）：
 *                                    可使用＝USABLE、NOT_STARTED（尚未開始，卡片顯示為不可點）；已使用＝USED；已失效＝EXPIRED、REVOKED
 *
 * 整體執行流程：
 *   Profile 進頁 → searchLineWalletWithLineUser → 依 studentCard 掛到各學生 → Coupons 依目前學生 groupWalletCoupons 顯示；
 *   LineBindingSuccess → claimLineFriendCoupon → 依標頭顯示提示。
 *   券上的文字（benefitText、thresholdText、scopeText、validUntilText、statusText、statusNote）由引擎產生，前端照印。
 */
import axios from "axios"

// 取券失敗時的預設提示（後端沒帶 message 時用）
const WALLET_ERROR_TEXT = '優惠券暫時無法顯示，請稍後再試'

// 頁籤與引擎狀態對應
const WALLET_TABS = {
    available: ['USABLE', 'NOT_STARTED'],
    used: ['USED'],
    invalid: ['EXPIRED', 'REVOKED']
}

export default {
    methods: {
        /**
         * 取回 LINE 帳號下所有綁定學生的券
         * @return {{ok: true, students: Array}|{ok: false, message: string}}
         */
        async searchLineWalletWithLineUser(lineUserId) {
            try {
                const response = await axios({
                    method: 'get',
                    url: `/shop/coupon/line-wallet?lineUserId=${encodeURIComponent(lineUserId)}`
                })
                const students = response.data && Array.isArray(response.data.students) ? response.data.students : null
                if (!students) {
                    return {ok: false, message: WALLET_ERROR_TEXT}
                }
                return {ok: true, students}
            } catch (error) {
                console.error(error)
                const data = error.response && error.response.data
                const message = data && typeof data.message === 'string' && data.message ? data.message : WALLET_ERROR_TEXT
                return {ok: false, message}
            }
        },

        /**
         * 觸發 LINE 好友券發放（shop-bg 收到 from=line@ 才發券）
         * @return {'issued'|'pending'|null} X-Coupon-Claim 標頭值；沒有標頭或呼叫失敗回 null
         */
        async claimLineFriendCoupon(studentCard) {
            try {
                const response = await axios({
                    method: 'get',
                    url: `/shop/coupon/list?studentCard=${encodeURIComponent(studentCard)}&from=line@`
                })
                // axios 的標頭名稱一律小寫
                const claim = response.headers && response.headers['x-coupon-claim']
                return claim === 'issued' || claim === 'pending' ? claim : null
            } catch (error) {
                console.error(error)
                return null
            }
        },

        /** 依引擎 status 分到三個頁籤；保留引擎回傳的順序（可使用：快到期的在前；其餘：效期新的在前） */
        groupWalletCoupons(coupons) {
            const list = Array.isArray(coupons) ? coupons : []
            const groups = {}
            Object.keys(WALLET_TABS).forEach(tab => {
                groups[tab] = list.filter(coupon => WALLET_TABS[tab].indexOf(coupon.status) !== -1)
            })
            return groups
        }
    }
}
