<template>
  <article id="line-binding-input">

    <div style="text-align: center;">
      <mu-button @click="choice = 'email'; changeSelectField();" :color="choice === 'email' ? '#0D6CBE' : 'grey'" class="choiceOptionButton">會員帳號</mu-button>
      <mu-button @click="choice = 'mobile'; changeSelectField();" :color="choice === 'mobile' ? '#0D6CBE' : 'grey'" class="choiceOptionButton">手機號碼</mu-button>
    </div>

    <!-- 會員帳號輸入框 -->
    <div class="write_area phone" v-show="choice === 'email'">
      <!-- 小標 -->
      <div class="subtitle">
        <span>請輸入會員帳號</span>
      </div>
      <mu-text-field v-model="email" type="text" placeholder="點擊以輸入會員帳號" action-icon="edit"
                     @keyup="emitGivenEmail" full-width max-length="50">
      </mu-text-field>
      <div style="color:#0D6CBE;">提醒您 : 帳號有區分大小寫</div>
    </div>

    <!-- 手機輸入框 -->
    <div class="write_area phone" v-show="choice === 'mobile'">
      <!-- 小標 -->
      <div class="subtitle">
        <span>請輸入手機</span><br/>
      </div>
      <mu-text-field v-model="mobile" type="text" placeholder="點擊以輸入手機" action-icon="edit"
                     @keyup="emitGivenMobile" full-width max-length="10">
      </mu-text-field>
      <div style="color:#0D6CBE;">提醒您 : 請輸入結帳時填寫的手機號碼資料</div>
    </div>
  </article>
</template>

<script>
import {mapState} from "vuex"
import studentService from "@/service/student-service"

export default {
  name: 'LineBindingInput',
  mixins: [studentService],

  data() {
    return {
      choice: 'email',
      options: {
        email: '會員帳號',
        mobile: '手機號碼'
      },
      mobile: '',
      email: '',
      mobileResultObj: {
        status: '',
        mobile: ''
      },
      emailResultObj: {
        status: '',
        email: ''
      }
    }
  },

  methods: {
    async emitGivenEmail() {
      const emailRegex = /^[A-Z0-9a-z._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,6}$/
      const result = emailRegex.test(this.email)
      if(result) {
        const student = await this.getStudentWithEmail()
        if(student){
          this.emailResultObj.student = student
          this.emailResultObj.studentCard = student.studentCard
          this.emailResultObj.status = 'Pass'
          this.emailResultObj.email = this.email
        }else{
          this.emailResultObj.status = 'StudentCardNotExistWithEmail'
        }
      } else {
        this.emailResultObj.status = 'invalid'
        this.emailResultObj.email = this.email
      }
      this.$emit('given-email', this.emailResultObj)
    },

    async emitGivenMobile() {
      const mobileRegex = /^09[0-9]{8}$/
      const result = mobileRegex.test(this.mobile)

      if (result) {
        const students = await this.getStudentsWithMobile()

        if (students && students.length > 0) {
          this.mobileResultObj.students = students
          this.mobileResultObj.status = 'Pass'
          this.mobileResultObj.mobile = this.mobile
        } else {
          this.mobileResultObj.status = 'StudentCardNotExistWithMobile'
        }
      } else {
        // binding procedure中 下一步button出現後，若重新輸入要再將該button移除
        this.mobileResultObj.status = 'invalid'
        this.mobileResultObj.mobile = this.mobile
      }
      this.$emit('given-mobile', this.mobileResultObj)
    },

    async getStudentsWithMobile() {
      const students = await this.searchStudentsWithMobile(this.mobile)
      return students
    },

    async getStudentWithEmail() {
      const student = await this.searchStudentWithEmail(this.email)
      if(student === 'student not found'){
        return null;
      }else{
        return student
      }
    },

    async changeSelectField() {
      if (this.choice === 'mobile') { // select 選單更換成手機 傳回手機號碼，如果該組手機號碼又有多位學生，則在觸發select選單
        await this.emitGivenMobile()
        this.$emit('check-mobile-behavior', this.mobileResultObj)
      } else if (this.choice === 'email') { // select 選單更換成會員帳號 傳回會員帳號
        await this.emitGivenEmail()
        this.$emit('check-email-behavior', this.emailResultObj)
      }
    }
  },

  computed: {
    ...mapState('binding', ['student'])
  }
}
</script>

<style lang="less">
#line-binding-input {
  .choiceOptionButton {
    font-size: 16px;
    border-radius: 0px;
    padding: 20px 20px;
  }

  .mu-input-label {
    // font-size: 24px;
    font-size: 1.25rem;
    font-weight: 500;
    color: #A8A8A8;
  }

  .mu-input {
    padding: 2px 0px;
    min-height: unset;
    border-bottom: 1px #DBDBDB solid;
    margin-bottom: 12px;
  }

  .mu-input.has-label {
    padding: 36px 0px 12px;
  }

  .mu-input.full-width.has-label {
    border: unset;
  }

  .mu-select {
    background-color: #fff;
    border-radius: 5px;
  }

  .mu-select-input {
    padding: 0px 8px;
    font-size: 16px;
    color: #01579b;
  }

  .mu-select-action {
    color: #01579b !important;
  }

  .mu-input-line {
    display: none;
  }

  .mu-input-focus-line.focus {
    display: none;
  }

  .choice-account {
    position: relative;
    top: -20px;
    font-size: 12px;
    color: #bdbdbd;
    text-decoration: underline;
  }

  .mu-input {
    font-size: 20px;

    input[type="text"]::-webkit-input-placeholder {
      font-size: 18px
    }

    .mu-input-help {
      // font-size: 12px;
      display: none;
    }
  }
}

.mu-option.is-selected .mu-item {
  color: #01579b;

  .mu-item-title {
    font-size: 18px;
  }
}

.mu-option .mu-item {
  .mu-item-title {
    font-size: 18px;
  }
}

.mu-popover {
  border-radius: 5px;
  margin-top: 40px;
}

.mu-list {
  padding: 0;
  border-radius: 5px;
}

.mu-option {
}

.mu-item-title {
  font-size: 16px !important;
}

// 填寫區塊
.write_area {
  margin: 12px 0px;
}
.write_area.phone{
  padding: 12px 0px;
  margin: 0;
}

// 小標
.subtitle {
  font-size: 15px;
  font-weight: 500;
  color: #A8A8A8;
}

.mu-text-field-input {
  font-size: 16px;
}

input::placeholder {
  transform: scale(0.8);
  transform-origin: center left;
  color: #DBDBDB;
}

.mu-input__focus {
  // color: #fafafa;
}

//輪播區塊
.mu-carousel {
  position: relative;
  width: 100%;
  height: 300px;
  overflow: hidden;
}

// 輪播點-位置
.mu-carousel-indicators {
  width: unset;
  height: unset;
  margin: 0;
  position: absolute;
  left: 50%;
  right: unset;
  top: unset;
  bottom: calc(8px + 56px);
  display: flex;
  justify-content: center;
  transform: translateX(-50%)
}

// 輪播點-大小
.mu-icon-button {
  width: 10px;
  height: 10px;
  padding: 0px;
  margin: 0px 10px;
}

// 輪播點-顏色
.mu-button-wrapper .mu-carousel-indicator-icon {
  background-color: #DBDBDB;
}

// 輪播點-顏色active
.mu-carousel-indicator-button__active .mu-carousel-indicator-icon {
  background-color: #FD9841;
}

// 大尺寸輪播圖樣式(附加.big-carousel)
.mu-carousel.big-carousel {
  overflow: unset;
  margin-top: 15px;
  border-radius: 10px;
  height: unset;
  padding-top: 55%;
  // 修正位置-上方
  .mu-carousel-button.mu-icon-button {
    transform: translateY(-50%);
    width: 60px;
    height: 60px;
    font-size: 60px;
  }

  // 修正位置-左方
  .mu-carousel-button.mu-icon-button.mu-carousel-button__left {
    left: 0px;
    transform: translate(-50%, 0%);
  }

  .mu-carousel-button__left::after {
    content: "";
    display: block;
    width: 20px;
    height: 40px;
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    background-image: url(../../asset/icon/arrow_shadow.svg);
    background-size: cover;
    opacity: 0.25;
    filter: blur(4px);
    z-index: -1;
  }

  // 修正位置-右方
  .mu-carousel-button.mu-icon-button.mu-carousel-button__right {
    right: 0px;
    transform: translate(50%, 0%);
  }

  .mu-carousel-button__right::after {
    content: "";
    display: block;
    width: 20px;
    height: 40px;
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%) rotate(180deg);
    background-image: url(../../asset/icon/arrow_shadow.svg);
    background-size: cover;
    opacity: 0.25;
    filter: blur(4px);
    z-index: -1;
  }

  // 輪播箭頭樣式
  .mu-button-wrapper {
    position: relative;
  }

  .mu-ripple-wrapper {
    box-shadow: 0px 0px 0px 0px rgba(0, 0, 0, 1);
  }
}

// 新增輪播樣式
.mu-carousel-item {
  img {
    width: 100%;
    height: auto;
  }
}

// 大尺寸輪播(附加.big-carousel)
.mu-carousel.big-carousel .mu-carousel-item {
  border-radius: 10px;
  display: block;
  text-decoration: none;
  // padding-top: 45%;
  position: absolute;
  top: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
</style>
