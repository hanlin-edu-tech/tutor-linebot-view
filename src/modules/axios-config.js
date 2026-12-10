import axios from 'axios'

// 本地開發設為 http://localhost:8080
axios.defaults.baseURL = ''
// 錯誤原樣往外丟（保留 error.response），呼叫端才讀得到後端回的 JSON；
// 原本直接傳 Promise.reject 沒綁 this，會變成 TypeError、拿不到 response
axios.interceptors.response.use(response => response, error => Promise.reject(error))

export default {
  install: (Vue, Option) => {
    Vue.prototype.$axios = axios
  }
}
