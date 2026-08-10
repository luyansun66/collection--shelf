<template>
  <div class="note-editor-wrapper">
    <div class="note-editor-toolbar">
      <div class="format-wrap">
        <button
          type="button"
          class="aa-btn"
          :class="{ open: formatOpen }"
          @click="formatOpen = !formatOpen"
          aria-label="格式"
        >
          Aa
        </button>
        <div v-if="formatOpen" class="format-menu">
          <div class="format-group">
            <span class="format-label">段落</span>
            <div class="format-btns">
              <button type="button" :class="{ active: selHeader === false }" @mousedown.prevent="setHeader(false)">正文</button>
              <button type="button" :class="{ active: selHeader === 1 }" @mousedown.prevent="setHeader(1)">标题</button>
              <button type="button" :class="{ active: selHeader === 2 }" @mousedown.prevent="setHeader(2)">小标题</button>
              <button type="button" :class="{ active: selCode }" @mousedown.prevent="toggleCode">代码</button>
            </div>
          </div>
          <div class="format-group">
            <span class="format-label">文字</span>
            <div class="format-btns">
              <button type="button" :class="{ active: selBold }" @mousedown.prevent="toggleFormat('bold')"><strong>B</strong></button>
              <button type="button" :class="{ active: selItalic }" @mousedown.prevent="toggleFormat('italic')"><em>I</em></button>
              <button type="button" :class="{ active: selUnderline }" @mousedown.prevent="toggleFormat('underline')"><u>U</u></button>
              <button type="button" :class="{ active: selStrike }" @mousedown.prevent="toggleFormat('strike')"><s>S</s></button>
            </div>
          </div>
          <div class="format-group">
            <span class="format-label">列表</span>
            <div class="format-btns">
              <button type="button" :class="{ active: selList === 'ordered' }" @mousedown.prevent="setList('ordered')">1.</button>
              <button type="button" :class="{ active: selList === 'bullet' }" @mousedown.prevent="setList('bullet')">•</button>
            </div>
          </div>
        </div>
      </div>
      <button type="button" class="tool-btn" title="插入图片" @click="triggerImage">
        <PhImage :size="14" weight="regular" />
      </button>
    </div>
    <div ref="editorRef" class="note-editor"></div>
    <input ref="fileInput" type="file" accept="image/*" class="visually-hidden" @change="onFileChange" />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';
import { PhImage } from '@phosphor-icons/vue';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import imageCompression from 'browser-image-compression';

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '写笔记...' }
});
const emit = defineEmits(['update:modelValue']);

const editorRef = ref(null);
const fileInput = ref(null);
let quill = null;

// Aa 格式菜单状态
const formatOpen = ref(false);
const selBold = ref(false);
const selItalic = ref(false);
const selUnderline = ref(false);
const selStrike = ref(false);
const selHeader = ref(false);
const selCode = ref(false);
const selList = ref(null);

const currentRange = () => {
  if (!quill) return null;
  const sel = quill.getSelection();
  if (sel && sel.length > 0) return sel;
  const len = quill.getLength();
  return { index: len - 1, length: 0 };
};

const updateSelectionState = () => {
  const range = quill.getSelection(true);
  if (!range) return;
  const fmt = quill.getFormat(range);
  selBold.value = !!fmt.bold;
  selItalic.value = !!fmt.italic;
  selUnderline.value = !!fmt.underline;
  selStrike.value = !!fmt.strike;
  selHeader.value = fmt.header === undefined ? false : fmt.header;
  selCode.value = !!fmt['code-block'];
  selList.value = fmt.list || null;
};

const applyLine = (name, value) => {
  const range = currentRange();
  if (!range) return;
  quill.formatLine(range.index, range.length || 1, name, value);
};

const setHeader = (v) => applyLine('header', v || false);
const toggleCode = () => applyLine('code-block', !selCode.value);
const setList = (v) => applyLine('list', selList.value === v ? false : v);
const toggleFormat = (name) => {
  const range = currentRange();
  if (!range) return;
  quill.format(name, !quill.getFormat(range)[name]);
};

// 图片
const compressImage = async (file) => {
  try {
    return await imageCompression(file, {
      maxSizeMB: 0.3,
      maxWidthOrHeight: 1024,
      useWebWorker: true
    });
  } catch (e) {
    console.warn('图片压缩失败，使用原图:', e);
    return file;
  }
};

const insertImage = async (file) => {
  const compressed = await compressImage(file);
  const reader = new FileReader();
  reader.onload = (e) => {
    const range = quill.getSelection(true);
    quill.insertEmbed(range.index, 'image', e.target.result);
    quill.setSelection(range.index + 1);
  };
  reader.readAsDataURL(compressed);
};

const handlePaste = (event) => {
  const items = event.clipboardData.items;
  for (const item of items) {
    if (item.type.indexOf('image') !== -1) {
      event.preventDefault();
      const file = item.getAsFile();
      if (file) insertImage(file);
      return;
    }
  }
};

const triggerImage = () => fileInput.value && fileInput.value.click();
const onFileChange = (e) => {
  if (e.target.files && e.target.files[0]) insertImage(e.target.files[0]);
  e.target.value = '';
};

// 点击外部关闭格式菜单
const onDocClick = (e) => {
  if (formatOpen.value && !e.target.closest('.format-wrap')) {
    formatOpen.value = false;
  }
};

onMounted(() => {
  if (!editorRef.value) return;

  quill = new Quill(editorRef.value, {
    theme: 'snow',
    placeholder: props.placeholder,
    modules: { toolbar: false }
  });

  if (props.modelValue) {
    quill.root.innerHTML = props.modelValue;
  }

  quill.on('text-change', () => {
    const html = quill.root.innerHTML;
    if (html !== props.modelValue) {
      emit('update:modelValue', html);
    }
    updateSelectionState();
  });
  quill.on('selection-change', updateSelectionState);

  editorRef.value.addEventListener('paste', handlePaste);
  document.addEventListener('click', onDocClick);
});

onBeforeUnmount(() => {
  if (editorRef.value) {
    editorRef.value.removeEventListener('paste', handlePaste);
  }
  document.removeEventListener('click', onDocClick);
  if (quill) {
    quill = null;
  }
});

watch(() => props.modelValue, (newVal) => {
  if (quill && newVal !== quill.root.innerHTML) {
    quill.root.innerHTML = newVal;
  }
});
</script>

<style scoped>
.visually-hidden { display: none; }
.note-editor-wrapper {
  border: 1px solid var(--line);
  border-radius: 12px;
  overflow: hidden;
  background: var(--surface);
}
.note-editor-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-soft);
}
.format-wrap { position: relative; }
.aa-btn {
  width: 34px;
  height: 28px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
  font-family: var(--font-heading);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: border-color var(--duration-fast) var(--ease-out-expo), background var(--duration-fast) var(--ease-out-expo);
}
.aa-btn:hover, .aa-btn.open { border-color: var(--accent); color: var(--accent); }
.format-menu {
  position: absolute;
  top: 34px;
  left: 0;
  z-index: 10;
  width: 240px;
  padding: 10px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: var(--shadow-lift);
}
.format-group { margin-bottom: 10px; }
.format-group:last-child { margin-bottom: 0; }
.format-label {
  display: block;
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-faint);
  margin-bottom: 6px;
}
.format-btns { display: flex; flex-wrap: wrap; gap: 6px; }
.format-btns button {
  min-width: 34px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink-soft);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color var(--duration-fast) var(--ease-out-expo), background var(--duration-fast) var(--ease-out-expo), color var(--duration-fast) var(--ease-out-expo);
}
.format-btns button:hover { border-color: var(--line-strong); color: var(--ink); }
.format-btns button.active {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent-deep);
}
.tool-btn {
  width: 34px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink-soft);
  cursor: pointer;
  transition: border-color var(--duration-fast) var(--ease-out-expo), color var(--duration-fast) var(--ease-out-expo);
}
.tool-btn:hover { border-color: var(--line-strong); color: var(--ink); }
.note-editor {
  min-height: 180px;
}
.note-editor :deep(.ql-container) { border: none; font-size: 0.9rem; }
.note-editor :deep(.ql-editor) { min-height: 180px; }
.note-editor :deep(.ql-editor img) {
  max-width: 100%;
  border-radius: 8px;
  margin: 8px 0;
}
</style>
