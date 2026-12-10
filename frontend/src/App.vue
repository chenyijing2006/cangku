<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { Refresh, Clock } from '@element-plus/icons-vue';
import Cebianlan from './components/Cebianlan.vue';
import { jianchaHouduanJiankang } from './api/syQingqiu.js';
import {
  syChufaQuanwangShuaxin,
  syQuanwangShuaxinZhong,
} from './components/gongju/syShuaxinTongzhi.js';

const route = useRoute();

// 当前页面标题与路径，来自 router/index.js 的 meta.biaoti
const dangqianBiaoti = computed(() => route.meta?.biaoti || '自贸港跨境溯源');
const dangqianLujing = computed(() => route.path);

// 后端健康状态
const houduanZaixian = ref(false);
const houduanJianchaZhong = ref(false);

async function jianchaHouduan() {
  houduanJianchaZhong.value = true;
  try {
    const jieguo = await jianchaHouduanJiankang();
    houduanZaixian.value = jieguo?.zhuangtai === 'ok';
  } catch (err) {
    houduanZaixian.value = false;
  } finally {
    houduanJianchaZhong.value = false;
  }
}

// 实时时钟
const dangqianShijian = ref('');
let jishiqi = null;
function gengxinShijian() {
  const riqi = new Date();
  const riqiWenben = riqi.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  });
  const shijianWenben = riqi.toLocaleTimeString('zh-CN', { hour12: false });
  dangqianShijian.value = `${riqiWenben}  ${shijianWenben}`;
}

function shuaxinQuanwang() {
  syChufaQuanwangShuaxin();
  jianchaHouduan();
}

onMounted(() => {
  jianchaHouduan();
  gengxinShijian();
  jishiqi = setInterval(gengxinShijian, 1000);
});
onUnmounted(() => {
  if (jishiqi) clearInterval(jishiqi);
});
</script>

<template>
  <div class="sy-zhengti">
    <Cebianlan />

    <div class="sy-neirong-qu">
      <!-- 顶部栏 -->
      <header class="sy-dinglan">
        <div class="sy-dinglan-zuo">
          <div class="sy-mianbaoxie">
            <span class="sy-mianbaoxie-gen">溯源系统</span>
            <span class="sy-mianbaoxie-fenge">/</span>
            <span class="sy-mianbaoxie-dangqian">{{ dangqianBiaoti }}</span>
          </div>
          <div class="sy-dinglan-biaoti">{{ dangqianBiaoti }}</div>
        </div>

        <div class="sy-dinglan-you">
          <button
            type="button"
            class="sy-zhuangtai-pill"
            :class="houduanZaixian ? 'is-zaixian' : 'is-lixian'"
            :title="houduanZaixian ? '业务后端在线（127.0.0.1:4000）' : '业务后端离线'"
            @click="jianchaHouduan"
          >
            <span class="sy-zhuangtai-dian"></span>
            <span>{{ houduanJianchaZhong ? '检测中' : houduanZaixian ? '后端在线' : '后端离线' }}</span>
          </button>

          <div class="sy-shizhong">
            <el-icon :size="15"><Clock /></el-icon>
            <span>{{ dangqianShijian }}</span>
          </div>

          <button
            type="button"
            class="sy-dinglan-shuaxin"
            :disabled="syQuanwangShuaxinZhong"
            title="刷新全网状态"
            @click="shuaxinQuanwang"
          >
            <el-icon :size="17" :class="{ 'is-zhuan': syQuanwangShuaxinZhong }">
              <Refresh />
            </el-icon>
          </button>
        </div>
      </header>

      <!-- 路由内容 -->
      <main class="sy-zhuneirong">
        <router-view v-slot="{ Component }">
          <transition name="sy-yemianqiehuan" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<style scoped>
.sy-zhengti {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sy-neirong-qu {
  flex: 1;
  min-width: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.sy-dinglan {
  flex: 0 0 auto;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 28px;
  background: rgba(255, 255, 255, 0.62);
  backdrop-filter: saturate(180%) blur(18px);
  -webkit-backdrop-filter: saturate(180%) blur(18px);
  border-bottom: 1px solid rgba(60, 60, 67, 0.08);
  z-index: 5;
}

.sy-mianbaoxie {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--sy-cizi);
}

.sy-mianbaoxie-fenge {
  color: rgba(110, 110, 115, 0.5);
}

.sy-mianbaoxie-dangqian {
  color: var(--el-color-primary);
  font-weight: 550;
}

.sy-dinglan-biaoti {
  margin-top: 3px;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--sy-zhuzi);
}

.sy-dinglan-you {
  display: flex;
  align-items: center;
  gap: 14px;
}

.sy-zhuangtai-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 550;
  cursor: pointer;
  transition: transform 0.16s var(--sy-tanxing-quxian), background-color 0.2s ease;
}

.sy-zhuangtai-pill:active {
  transform: scale(0.96);
}

.sy-zhuangtai-pill.is-zaixian {
  color: #1a8f34;
  background: rgba(40, 205, 65, 0.12);
  border-color: rgba(40, 205, 65, 0.22);
}

.sy-zhuangtai-pill.is-lixian {
  color: #d9362e;
  background: rgba(255, 59, 48, 0.1);
  border-color: rgba(255, 59, 48, 0.2);
}

.sy-zhuangtai-dian {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.sy-zhuangtai-pill.is-zaixian .sy-zhuangtai-dian {
  box-shadow: 0 0 0 3px rgba(40, 205, 65, 0.18);
}

.sy-shizhong {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--sy-cizi);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.sy-dinglan-shuaxin {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--sy-kapian-biankuang);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.7);
  color: var(--sy-cizi);
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.16s var(--sy-tanxing-quxian);
}

.sy-dinglan-shuaxin:hover:not(:disabled) {
  background: #fff;
  color: var(--el-color-primary);
}

.sy-dinglan-shuaxin:active:not(:disabled) {
  transform: scale(0.93) rotate(90deg);
}

.sy-dinglan-shuaxin:disabled {
  opacity: 0.6;
  cursor: default;
}

.is-zhuan {
  animation: syXuanzhuan 0.9s linear infinite;
}

@keyframes syXuanzhuan {
  to {
    transform: rotate(360deg);
  }
}

.sy-zhuneirong {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px 28px 32px;
}

@media (max-width: 900px) {
  .sy-dinglan {
    padding: 0 16px;
  }
  .sy-shizhong {
    display: none;
  }
  .sy-zhuneirong {
    padding: 16px;
  }
}
</style>
