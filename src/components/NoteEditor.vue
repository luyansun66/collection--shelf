<template>
  <div class="note-editor-wrapper">
    <div ref="editorRef" class="note-editor"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import imageCompression from 'browser-image-compression';

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '写笔记...' }
});
const emit = defineEmits(['update:modelValue']);

const editorRef = ref(null);
let quill = null;

// 压缩图片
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

// 插入图片到编辑器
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

// 处理粘贴事件（拦截图片）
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

// 初始化图片上传
const setupImageHandler = () => {
  const toolbar = quill.getModule('toolbar');
  toolbar.addHandler('image', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      if (input.files && input.files[0]) {
        insertImage(input.files[0]);
      }
    };
    input.click();
  });
};

onMounted(() => {
  if (!editorRef.value) return;

  quill = new Quill(editorRef.value, {
    theme: 'snow',
    placeholder: props.placeholder,
    modules: {
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        ['code-block'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ indent: '-1' }, { indent: '+1' }],
        ['image']
      ]
    }
  });

  // 设置初始内容
  if (props.modelValue) {
    quill.root.innerHTML = props.modelValue;
  }

  // 监听内容变化
  quill.on('text-change', () => {
    const html = quill.root.innerHTML;
    if (html !== props.modelValue) {
      emit('update:modelValue', html);
    }
  });

  // 图片粘贴
  editorRef.value.addEventListener('paste', handlePaste);

  // 图片按钮
  setupImageHandler();
});

onUnmounted(() => {
  if (editorRef.value) {
    editorRef.value.removeEventListener('paste', handlePaste);
  }
  if (quill) {
    quill = null;
  }
});

// 监听外部内容更新
watch(() => props.modelValue, (newVal) => {
  if (quill && newVal !== quill.root.innerHTML) {
    quill.root.innerHTML = newVal;
  }
});
</script>

<style scoped>
.note-editor-wrapper {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  overflow: hidden;
}
.note-editor {
  min-height: 200px;
}
.note-editor :deep(.ql-toolbar) {
  border: none;
  border-bottom: 1px solid #e5e7eb;
  background: #fafafa;
}
.note-editor :deep(.ql-container) {
  border: none;
  font-size: 0.9rem;
}
.note-editor :deep(.ql-editor) {
  min-height: 200px;
}
.note-editor :deep(.ql-editor img) {
  max-width: 100%;
  border-radius: 8px;
  margin: 8px 0;
}
</style>
