<template>
  <div class="note-editor-wrapper">
    <div class="note-editor-toolbar">
      <div class="toolbar-groups">
        <div class="tool-group para-group">
          <span class="group-label">段落</span>
          <div class="group-btns">
            <div class="para-dropdown" :class="{ open: paraOpen }" ref="paraDropdownRef">
              <button type="button" class="para-trigger" @mousedown.prevent="paraOpen = !paraOpen">
                <span class="para-trigger-label">{{ currentParaLabel }}</span>
                <svg class="para-arrow" width="10" height="10" viewBox="0 0 10 10"><path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
              <div v-if="paraOpen" class="para-menu" @mousedown.stop>
                <button
                  v-for="opt in paraOptions"
                  :key="opt.key"
                  type="button"
                  :class="{ active: currentParaKey === opt.key }"
                  @mousedown.prevent="setPara(opt.key); paraOpen = false"
                >{{ opt.label }}</button>
              </div>
            </div>
          </div>
        </div>
        <div class="tool-group">
          <span class="group-label">文字</span>
          <div class="group-btns">
            <button type="button" :class="{ active: selBold }" @mousedown.prevent="toggleFormat('bold')"><strong>B</strong></button>
            <button type="button" :class="{ active: selItalic }" @mousedown.prevent="toggleFormat('italic')"><em>I</em></button>
            <button type="button" :class="{ active: selUnderline }" @mousedown.prevent="toggleFormat('underline')"><u>U</u></button>
            <button type="button" :class="{ active: selStrike }" @mousedown.prevent="toggleFormat('strike')"><s>S</s></button>
          </div>
        </div>
        <div class="tool-group">
          <span class="group-label">列表</span>
          <div class="group-btns">
            <button type="button" :class="{ active: selList === 'ordered' }" @mousedown.prevent="setList('ordered')">1.</button>
            <button type="button" :class="{ active: selList === 'bullet' }" @mousedown.prevent="setList('bullet')">&bull;</button>
          </div>
        </div>
        <div class="tool-group table-group">
          <span class="group-label">表格</span>
          <div class="group-btns">
            <button type="button" class="table-trigger" :class="{ open: tableOpen }" @mousedown.prevent="tableOpen = !tableOpen">
              插入表格
            </button>
          </div>
          <div v-if="tableOpen" class="table-menu">
            <div class="table-stepper">
              <label>行
                <input type="number" min="2" max="8" v-model.number="tableRows" />
              </label>
              <label>列
                <input type="number" min="1" max="6" v-model.number="tableCols" />
              </label>
            </div>
            <button type="button" class="table-insert" @mousedown.prevent="insertTable">插入</button>
          </div>
        </div>
      </div>
      <div class="toolbar-right">
        <button type="button" class="tool-btn" title="添加文件/媒体" @click="triggerFile">
          <PhPaperclip :size="14" weight="regular" />
        </button>
      </div>
    </div>

    <div v-if="inTable" class="table-actions">
      <span class="table-actions-label">表格</span>
      <button type="button" @mousedown.prevent="tableAction('insertRowAbove')">上方插入行</button>
      <button type="button" @mousedown.prevent="tableAction('insertRowBelow')">下方插入行</button>
      <button type="button" @mousedown.prevent="tableAction('insertColumnLeft')">左插入列</button>
      <button type="button" @mousedown.prevent="tableAction('insertColumnRight')">右插入列</button>
      <button type="button" @mousedown.prevent="tableAction('deleteRow')">删除行</button>
      <button type="button" @mousedown.prevent="tableAction('deleteColumn')">删除列</button>
    </div>

    <div ref="editorRef" class="note-editor"></div>
    <input
      ref="fileInput"
      type="file"
      class="visually-hidden"
      accept="image/*,.pdf,.doc,.docx,.txt,.md"
      @change="onFileChange"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { PhPaperclip } from '@phosphor-icons/vue';
import Quill from 'quill';
import Table from 'quill/modules/table';
import 'quill/dist/quill.snow.css';
import imageCompression from 'browser-image-compression';
import { useToast } from '../composables/useToast';

Quill.register('modules/table', Table, true);

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '写笔记...' }
});
const emit = defineEmits(['update:modelValue']);
const { error } = useToast();

const editorRef = ref(null);
const fileInput = ref(null);
const paraDropdownRef = ref(null);
let quill = null;

// 格式状态
const selBold = ref(false);
const selItalic = ref(false);
const selUnderline = ref(false);
const selStrike = ref(false);
const selList = ref(null);

// 段落下拉
const paraOpen = ref(false);
const currentParaKey = ref('body');

const paraOptions = [
  { key: 'h1', label: '标题' },
  { key: 'h2', label: '小标题' },
  { key: 'h3', label: '副标题' },
  { key: 'body', label: '正文' },
  { key: 'code', label: '等宽样式' },
  { key: 'quote', label: '引用块' }
];

const currentParaLabel = computed(() => {
  const found = paraOptions.find(opt => opt.key === currentParaKey.value);
  return found ? found.label : '正文';
});

// 表格状态
const tableOpen = ref(false);
const tableRows = ref(3);
const tableCols = ref(3);
const inTable = ref(false);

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
  selList.value = fmt.list || null;

  // 判断当前段落格式
  if (fmt['code-block']) {
    currentParaKey.value = 'code';
  } else if (fmt.blockquote) {
    currentParaKey.value = 'quote';
  } else if (fmt.header) {
    const level = fmt.header;
    currentParaKey.value = level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3';
  } else {
    currentParaKey.value = 'body';
  }

  // 光标是否在表格内
  try {
    const leaf = quill.getLeaf(range.index);
    let el = leaf && leaf[0] ? leaf[0].domNode : null;
    while (el && el.tagName !== 'TABLE') el = el.parentElement;
    inTable.value = !!el;
  } catch {
    inTable.value = false;
  }
};

const applyLine = (name, value) => {
  const range = currentRange();
  if (!range) return;
  quill.formatLine(range.index, range.length || 1, name, value);
};

const setPara = (key) => {
  // 先清除所有段落级的格式
  const range = currentRange();
  if (!range) return;

  // 取消 code-block
  if (quill.getFormat(range)['code-block']) {
    quill.formatLine(range.index, range.length || 1, 'code-block', false);
  }
  // 取消 blockquote
  if (quill.getFormat(range)['blockquote']) {
    quill.formatLine(range.index, range.length || 1, 'blockquote', false);
  }

  if (key === 'code') {
    applyLine('code-block', true);
  } else if (key === 'quote') {
    applyLine('blockquote', true);
  } else if (key === 'h1') {
    applyLine('header', 1);
  } else if (key === 'h2') {
    applyLine('header', 2);
  } else if (key === 'h3') {
    applyLine('header', 3);
  } else {
    // body
    applyLine('header', false);
  }

  currentParaKey.value = key;
};

const setList = (v) => applyLine('list', selList.value === v ? false : v);
const toggleFormat = (name) => {
  const range = currentRange();
  if (!range) return;
  quill.format(name, !quill.getFormat(range)[name]);
};

// 表格
const insertTable = () => {
  const rows = Math.min(Math.max(tableRows.value || 3, 2), 8);
  const cols = Math.min(Math.max(tableCols.value || 3, 1), 6);
  quill.getModule('table').insertTable(rows, cols);
  tableOpen.value = false;
  updateSelectionState();
};
const tableAction = (action) => {
  const table = quill.getModule('table');
  if (table && typeof table[action] === 'function') {
    table[action]();
    updateSelectionState();
  }
};

// 图片/文件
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

const insertFile = (file) => {
  if (file.size > 2 * 1024 * 1024) {
    error('文件不能超过 2MB');
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    const range = quill.getSelection(true);
    const text = '附件：' + file.name;
    quill.insertText(range.index, text, 'user');
    quill.setSelection(range.index, text.length);
    quill.format('link', e.target.result);
    quill.setSelection(range.index + text.length);
  };
  reader.readAsDataURL(file);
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

// 点击外部关闭下拉
const onClickOutside = (e) => {
  if (paraDropdownRef.value && !paraDropdownRef.value.contains(e.target)) {
    paraOpen.value = false;
  }
};

const triggerFile = () => fileInput.value && fileInput.value.click();
const onFileChange = (e) => {
  const file = e && e.target && e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (file.type.startsWith('image/')) insertImage(file);
  else insertFile(file);
};

onMounted(() => {
  if (!editorRef.value) return;

  quill = new Quill(editorRef.value, {
    theme: 'snow',
    placeholder: props.placeholder,
    modules: { toolbar: false, table: true }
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
  document.addEventListener('mousedown', onClickOutside);
});

onBeforeUnmount(() => {
  if (editorRef.value) {
    editorRef.value.removeEventListener('paste', handlePaste);
  }
  document.removeEventListener('mousedown', onClickOutside);
  quill = null;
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
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 10px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-soft);
}
.toolbar-groups {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  flex: 1;
  min-width: 0;
}
.toolbar-right { margin-left: auto; }
.tool-group {
  display: flex;
  align-items: center;
  gap: 6px;
}
.group-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-faint);
  white-space: nowrap;
}
.group-btns { display: flex; flex-wrap: wrap; gap: 4px; }
.group-btns button,
.table-trigger {
  min-width: 30px;
  height: 26px;
  padding: 0 7px;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--surface);
  color: var(--ink-soft);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition: border-color var(--duration-fast) var(--ease-out-expo), background var(--duration-fast) var(--ease-out-expo), color var(--duration-fast) var(--ease-out-expo);
}
.group-btns button:hover,
.table-trigger:hover { border-color: var(--line-strong); color: var(--ink); }
.group-btns button.active,
.table-trigger.open {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent-deep);
}

/* 段落下拉 */
.para-group { position: relative; }
.para-dropdown { position: relative; }
.para-trigger {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 90px;
  height: 26px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--surface);
  color: var(--ink-soft);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition: border-color var(--duration-fast) var(--ease-out-expo), background var(--duration-fast) var(--ease-out-expo), color var(--duration-fast) var(--ease-out-expo);
}
.para-trigger:hover { border-color: var(--line-strong); color: var(--ink); }
.para-dropdown.open .para-trigger {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent-deep);
}
.para-trigger-label { flex: 1; text-align: left; }
.para-arrow { flex-shrink: 0; transition: transform var(--duration-fast) var(--ease-out-expo); }
.para-dropdown.open .para-arrow { transform: rotate(180deg); }

.para-menu {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: 10;
  min-width: 110px;
  padding: 4px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
  box-shadow: var(--shadow-lift);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.para-menu button {
  width: 100%;
  height: 28px;
  padding: 0 10px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--ink-soft);
  font-family: var(--font-body);
  font-size: 12.5px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background var(--duration-fast) var(--ease-out-expo), color var(--duration-fast) var(--ease-out-expo);
}
.para-menu button:hover {
  background: var(--surface-soft);
  color: var(--ink);
}
.para-menu button.active {
  background: var(--accent-soft);
  color: var(--accent-deep);
  font-weight: 600;
}

.table-group { position: relative; }
.table-menu {
  position: absolute;
  top: 32px;
  left: 0;
  z-index: 10;
  width: 190px;
  padding: 10px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: var(--shadow-lift);
}
.table-stepper { display: flex; gap: 10px; margin-bottom: 10px; }
.table-stepper label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-soft);
}
.table-stepper input {
  width: 46px;
  padding: 4px 6px;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--surface);
  color: var(--ink);
  font-size: 12px;
}
.table-insert {
  width: 100%;
  height: 28px;
  border: none;
  border-radius: 8px;
  background: var(--btn);
  color: var(--btn-contrast);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.table-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--accent-soft) 55%, var(--surface));
}
.table-actions-label { font-size: 11.5px; font-weight: 700; color: var(--accent-deep); margin-right: 4px; }
.table-actions button {
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--surface);
  color: var(--ink-soft);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.table-actions button:hover { border-color: var(--line-strong); color: var(--ink); }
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
.note-editor { min-height: 180px; }
.note-editor :deep(.ql-container) { border: none; font-size: 0.9rem; }
.note-editor :deep(.ql-editor) { min-height: 180px; }
.note-editor :deep(.ql-editor img) {
  max-width: 100%;
  border-radius: 8px;
  margin: 8px 0;
}
.note-editor :deep(.ql-editor table) {
  border-collapse: collapse;
  width: 100%;
  margin: 10px 0;
}
.note-editor :deep(.ql-editor td) {
  border: 1px solid var(--line-strong);
  padding: 6px 10px;
  min-width: 40px;
}
.note-editor :deep(.ql-editor a) { color: var(--accent); }
</style>
