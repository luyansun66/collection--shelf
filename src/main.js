import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(router)

// 滚动入场指令：元素进入视口后淡入上移（IntersectionObserver，无 scroll 监听）
app.directive('reveal', {
  mounted(el) {
    el.classList.add('reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          el.classList.add('reveal-in');
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12 });
    io.observe(el);
  }
})

app.mount('#app')
