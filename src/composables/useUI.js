import { reactive } from 'vue';

// 全局弹窗状态：任何视图都可以打开全局弹窗（保存 / 详情 / 设置）
const state = reactive({
  saveOpen: false,
  settingsOpen: false,
  detailPost: null,
  detailVisible: false
});

export function useUI() {
  const openSave = () => { state.saveOpen = true; };
  const closeSave = () => { state.saveOpen = false; };

  const openSettings = () => { state.settingsOpen = true; };
  const closeSettings = () => { state.settingsOpen = false; };

  const openDetail = (post) => {
    state.detailPost = post;
    state.detailVisible = true;
  };
  const closeDetail = () => {
    state.detailVisible = false;
    state.detailPost = null;
  };

  // 保持 reactive 引用不变（不能用展开运算符，否则丢失响应性）
  return Object.assign(state, {
    openSave,
    closeSave,
    openSettings,
    closeSettings,
    openDetail,
    closeDetail
  });
}
