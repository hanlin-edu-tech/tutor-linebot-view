import Vue from 'vue'
import Vuex from 'vuex'
import binding from './modules/binding'
import step from './modules/step'
import common from "@/store/modules/common"
import accountManagement from "@/store/modules/account-management";

Vue.use(Vuex)
const store = new Vuex.Store({
  modules: {
    binding,
    step,
    common,
    accountManagement
  }
})

export default store
