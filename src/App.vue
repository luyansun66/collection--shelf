<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import ToastHost from './components/ToastHost.vue';

const route = useRoute();

// ── Shared video (persists across all route changes) ──
const videoRef = ref(null);
const videoHidden = ref(false);
const videoStarted = ref(false);
const videoSrc = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260530_042513_df96a13b-6155-4f6e-8b93-c9dee66fba08.mp4';
const SENSITIVITY = 1.5;
let prevX = null, targetTime = null, isSeeking = false;
let fallbackTimer = null;
let cleanup = null;

const onVideoCanPlay = () => { videoStarted.value = true; };
const onVideoPlaying = () => { videoStarted.value = true; };
const onVideoError = () => { videoHidden.value = true; };

// 视频超时未开始播放则隐藏，露出页面兜底背景，避免黑屏
const hideVideoIfStuck = () => {
  clearTimeout(fallbackTimer);
  fallbackTimer = setTimeout(() => {
    if (!videoStarted.value) videoHidden.value = true;
  }, 4000);
};

onMounted(() => {
  hideVideoIfStuck();
  // Safari 挂起后台标签页后，视频常停在黑帧；回到前台时若未开始播放则强制重载
  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      const v = videoRef.value;
      if (v && !videoStarted.value) {
        v.load();
        hideVideoIfStuck();
      }
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);
  cleanup = () => {
    document.removeEventListener('visibilitychange', onVisibilityChange);
    clearTimeout(fallbackTimer);
  };
});

onBeforeUnmount(() => { if (cleanup) cleanup(); });

const onMouseMove = (e) => {
  if (prevX === null) { prevX = e.clientX; return; }
  const delta = e.clientX - prevX;
  prevX = e.clientX;
  const v = videoRef.value;
  if (!v || !v.duration) return;

  const timeOffset = (delta / window.innerWidth) * SENSITIVITY * v.duration;
  const raw = (v.paused && Math.abs(v.currentTime - v.duration) < 0.1) ? 0 : v.currentTime;
  targetTime = Math.max(0, Math.min(v.duration - 0.01, raw + timeOffset));

  if (!isSeeking) {
    isSeeking = true;
    v.currentTime = targetTime;
  }
};
const onSeeked = () => {
  isSeeking = false;
  if (targetTime !== null) {
    const v = videoRef.value;
    if (v) { isSeeking = true; v.currentTime = targetTime; }
  }
};
const onVideoEnded = () => {
  const v = videoRef.value;
  if (v) {
    v.pause();
    v.currentTime = v.duration - 0.1;
    targetTime = null;
    isSeeking = false;
  }
};
const onMetadata = () => {
  const v = videoRef.value;
  if (v && v.duration) {
    v.currentTime = v.duration * 0.6;
  }
};

// Always keep video element alive; control visibility & scrubbing via route
const isHero = ref(false);
watch(() => route.path, (path) => {
  isHero.value = path === '/';
  if (path === '/') {
    prevX = null; isSeeking = false; targetTime = null;
    window.addEventListener('mousemove', onMouseMove);
    // Seek to 60% if metadata already loaded (keep-alive restored)
    const v = videoRef.value;
    if (v && v.readyState >= 1 && v.duration) {
      v.currentTime = v.duration * 0.6;
    }
  } else {
    window.removeEventListener('mousemove', onMouseMove);
  }
}, { immediate: true });
</script>

<template>
  <div id="app">
    <a href="#main-content" class="skip-link">跳到主要内容</a>
    <!-- Always rendered; visible only on / (opacity avoids browser unloading the video) -->
    <video
      ref="videoRef"
      muted
      playsinline
      preload="auto"
      class="bg-video"
      :class="{ 'bg-video-hidden': !isHero || videoHidden }"
      @seeked="onSeeked"
      @ended="onVideoEnded"
      @loadedmetadata="onMetadata"
      @canplay="onVideoCanPlay"
      @playing="onVideoPlaying"
      @error="onVideoError"
    >
      <source :src="videoSrc" type="video/mp4" />
    </video>

    <main id="main-content">
      <RouterView />
    </main>

    <ToastHost />
  </div>
</template>

<style>
#app {
  min-height: 100dvh;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.bg-video {
  position: fixed; inset: 0; z-index: 0;
  width: 100%; height: 100%; object-fit: cover; object-position: 70% center;
  pointer-events: none;
  background: #000;
  opacity: 1;
  transition: opacity 0.3s;
}
.bg-video-hidden {
  opacity: 0;
}
</style>
