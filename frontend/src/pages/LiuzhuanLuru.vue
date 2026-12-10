<script setup>
import { computed, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import {
  Box,
  EditPen,
  Document,
  UploadFilled,
  Download,
  Refresh,
  Lock,
  InfoFilled,
  CircleCheckFilled,
} from '@element-plus/icons-vue';
import {
  huoquShangpinLiebiao,
  chuangjianShangpinDangan,
} from '../api/shangpinApi.js';
import { tijiaoSuyuanShijian } from '../api/suyuanApi.js';
import {
  huoquDanzhengLiebiao,
  shangchuanDanzhengWenjian,
  pinjieXiazaiDizhi,
} from '../api/danzhengApi.js';
import { jueseXuanxiangLiebiao, huanjieMingchengZidian } from '../peizhi/jueseZidian.js';
import {
  syDuanHaxi,
  syGeshihuaShijian,
  syGeshihuaWenjianDaxiao,
} from '../components/gongju/syGeshihua.js';

// ---------- 商品建档 ----------
const shangpinCanzhao = () => ({
  shangpinBianma: '',
  shangpinMingcheng: '',
  yuanchandi: '',
  guige: '',
  piciHao: '',
});
const shangpinBiaodan = reactive(shangpinCanzhao());
const shangpinGuize = {
  shangpinBianma: [{ required: true, message: '请输入商品编码', trigger: 'blur' }],
  shangpinMingcheng: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
};
const shangpinJiazaiZhong = ref(false);
const shangpinTijiaoZhong = ref(false);
const shangpinLiebiao = ref([]);

async function jiazaiShangpin() {
  shangpinJiazaiZhong.value = true;
  try {
    shangpinLiebiao.value = (await huoquShangpinLiebiao()).shuju || [];
  } catch (err) {
    ElMessage.error(`加载商品档案失败：${err.message}`);
  } finally {
    shangpinJiazaiZhong.value = false;
  }
}

async function jianDang() {
  shangpinTijiaoZhong.value = true;
  try {
    const jieguo = await chuangjianShangpinDangan({ ...shangpinBiaodan });
    ElMessage.success(`建档成功，溯源码：${jieguo.shuju?.suyuanMa}`);
    Object.assign(shangpinBiaodan, shangpinCanzhao());
    jiazaiShangpin();
  } catch (err) {
    ElMessage.error(`建档失败：${err.message}`);
  } finally {
    shangpinTijiaoZhong.value = false;
  }
}

// ---------- 单证存证 ----------
const danzhengLiebiao = ref([]);
const danzhengJiazaiZhong = ref(false);
const zuijinDanzheng = ref(null);

async function jiazaiDanzheng() {
  danzhengJiazaiZhong.value = true;
  try {
    danzhengLiebiao.value = (await huoquDanzhengLiebiao()).shuju || [];
  } catch (err) {
    ElMessage.error(`加载单证列表失败：${err.message}`);
  } finally {
    danzhengJiazaiZhong.value = false;
  }
}

async function shangchuanDanzheng(qingqiu) {
  try {
    const jieguo = await shangchuanDanzhengWenjian(qingqiu.file);
    zuijinDanzheng.value = jieguo.shuju;
    ElMessage.success('单证原件已存证，SHA-256 指纹已生成');
    shijianBiaodan.danzhengMingcheng = jieguo.shuju?.danzhengMingcheng || qingqiu.file.name;
    shijianBiaodan.danzhengHash = jieguo.shuju?.danzhengHash || '';
    jiazaiDanzheng();
  } catch (err) {
    ElMessage.error(`单证上传失败：${err.message}`);
  }
}

// ---------- 流转上链 ----------
const shijianCanzhao = () => ({
  suyuanMa: '',
  caozuoJuese: '',
  huanjie: '',
  didian: '',
  beizhu: '',
  danzhengMingcheng: '',
  danzhengHash: '',
});
const shijianBiaodan = reactive(shijianCanzhao());
const shijianGuize = {
  suyuanMa: [{ required: true, message: '请选择溯源码', trigger: 'change' }],
  caozuoJuese: [{ required: true, message: '请选择操作角色', trigger: 'change' }],
  huanjie: [{ required: true, message: '请选择流转环节', trigger: 'change' }],
  didian: [{ required: true, message: '请输入操作地点', trigger: 'blur' }],
};
const shijianTijiaoZhong = ref(false);

const dangqianJuese = computed(() =>
  jueseXuanxiangLiebiao.find((xiang) => xiang.juese === shijianBiaodan.caozuoJuese) || null
);
const huanjieXuanxiang = computed(() => dangqianJuese.value?.yunxuHuanjie || []);

function onJueseChange(juese) {
  shijianBiaodan.caozuoJuese = juese;
  shijianBiaodan.huanjie = '';
  const peizhi = jueseXuanxiangLiebiao.find((xiang) => xiang.juese === juese);
  shijianBiaodan.didian = peizhi?.morenDidian || '';
}

async function tijiaoShijian() {
  shijianTijiaoZhong.value = true;
  try {
    await tijiaoSuyuanShijian({ ...shijianBiaodan });
    ElMessage.success('流转事件已签名并成功上链');
    shijianBiaodan.beizhu = '';
  } catch (err) {
    ElMessage.error(`上链失败：${err.message}`);
  } finally {
    shijianTijiaoZhong.value = false;
  }
}

jiazaiShangpin();
jiazaiDanzheng();
</script>

<template>
  <div class="sy-yemian">
    <div class="sy-yemiantoubu sy-jianju-xia">
      <div>
        <h2 class="sy-yemianbiaoti">跨境流转与存证</h2>
        <p class="sy-fubiaoti">完成商品批次建档、单证 SHA-256 存证，并以角色私钥签名提交流转事件上链</p>
      </div>
    </div>

    <!-- 步骤指示 -->
    <div class="sy-buzhou sy-jianju-xia">
      <div class="sy-buzhou-xiang">
        <span class="sy-buzhou-hao">1</span>
        <span class="sy-buzhou-wenzi">商品批次建档</span>
      </div>
      <span class="sy-buzhou-xian"></span>
      <div class="sy-buzhou-xiang">
        <span class="sy-buzhou-hao">2</span>
        <span class="sy-buzhou-wenzi">单证指纹存证</span>
      </div>
      <span class="sy-buzhou-xian"></span>
      <div class="sy-buzhou-xiang">
        <span class="sy-buzhou-hao">3</span>
        <span class="sy-buzhou-wenzi">签名流转上链</span>
      </div>
    </div>

    <el-row :gutter="16" class="sy-jianju-xia">
      <!-- 商品建档 -->
      <el-col :span="12">
        <el-card class="sy-kapian sy-kapian-man">
          <template #header>
            <div class="sy-mokuaitoubu">
              <div class="sy-kapian-tou">
                <span class="sy-tou-tubiao sy-tou-lan"><el-icon :size="16"><Box /></el-icon></span>
                <span class="sy-mokuaibiaoti">① 跨境商品建档</span>
              </div>
              <el-button link type="primary" size="small" :loading="shangpinJiazaiZhong" @click="jiazaiShangpin">
                <el-icon class="el-icon--left"><Refresh /></el-icon>刷新
              </el-button>
            </div>
          </template>
          <el-form :model="shangpinBiaodan" :rules="shangpinGuize" label-width="90px" size="default">
            <el-row :gutter="12">
              <el-col :span="12">
                <el-form-item label="商品编码" prop="shangpinBianma">
                  <el-input v-model="shangpinBiaodan.shangpinBianma" placeholder="如 SP-2026-001" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="商品名称" prop="shangpinMingcheng">
                  <el-input v-model="shangpinBiaodan.shangpinMingcheng" placeholder="请输入商品名称" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="12">
              <el-col :span="12">
                <el-form-item label="原产国">
                  <el-input v-model="shangpinBiaodan.yuanchandi" placeholder="默认澳大利亚" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="规格">
                  <el-input v-model="shangpinBiaodan.guige" placeholder="默认标准包装" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="批次号">
              <el-input v-model="shangpinBiaodan.piciHao" placeholder="留空将自动生成 BATCH-时间戳" />
            </el-form-item>
            <div class="sy-tishi-tiao">
              <el-icon :size="14"><InfoFilled /></el-icon>
              <span>建档成功后系统自动生成唯一溯源码（FTP-年份-序号），同时校验链上历史记录避免重复。</span>
            </div>
            <el-form-item class="sy-jianju-shang">
              <el-button type="primary" :loading="shangpinTijiaoZhong" @click="jianDang">
                <el-icon class="el-icon--left"><CircleCheckFilled /></el-icon>提交建档
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 流转上链 -->
      <el-col :span="12">
        <el-card class="sy-kapian sy-kapian-man">
          <template #header>
            <div class="sy-mokuaitoubu">
              <div class="sy-kapian-tou">
                <span class="sy-tou-tubiao sy-tou-zi"><el-icon :size="16"><EditPen /></el-icon></span>
                <span class="sy-mokuaibiaoti">③ 流转事件上链</span>
              </div>
              <el-tag type="warning" size="small" effect="plain">
                <el-icon class="el-icon--left" :size="12"><Lock /></el-icon>Ed25519 签名
              </el-tag>
            </div>
          </template>
          <el-form :model="shijianBiaodan" :rules="shijianGuize" label-width="90px" size="default">
            <el-form-item label="溯源码" prop="suyuanMa">
              <el-select v-model="shijianBiaodan.suyuanMa" filterable placeholder="请选择已建档商品">
                <el-option
                  v-for="xiang in shangpinLiebiao"
                  :key="xiang.suyuanMa"
                  :label="`${xiang.suyuanMa} · ${xiang.shangpinMingcheng}`"
                  :value="xiang.suyuanMa"
                />
              </el-select>
            </el-form-item>
            <el-row :gutter="12">
              <el-col :span="12">
                <el-form-item label="操作角色" prop="caozuoJuese">
                  <el-select
                    :model-value="shijianBiaodan.caozuoJuese"
                    placeholder="请选择角色"
                    @update:model-value="onJueseChange"
                  >
                    <el-option
                      v-for="xiang in jueseXuanxiangLiebiao"
                      :key="xiang.juese"
                      :label="xiang.mingcheng"
                      :value="xiang.juese"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="流转环节" prop="huanjie">
                  <el-select
                    v-model="shijianBiaodan.huanjie"
                    placeholder="请先选择角色"
                    :disabled="!huanjieXuanxiang.length"
                  >
                    <el-option
                      v-for="huanjie in huanjieXuanxiang"
                      :key="huanjie"
                      :label="huanjieMingchengZidian[huanjie] || huanjie"
                      :value="huanjie"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <div v-if="dangqianJuese" class="sy-juese-tishi">
              <el-icon :size="13"><Lock /></el-icon>
              <span>{{ dangqianJuese.mingcheng }} · {{ dangqianJuese.jiedianShuoming }} · 可提交 {{ huanjieXuanxiang.length }} 个环节</span>
            </div>
            <el-form-item label="操作地点" prop="didian">
              <el-input v-model="shijianBiaodan.didian" placeholder="请输入操作地点" />
            </el-form-item>
            <el-form-item label="单证指纹">
              <el-input
                v-model="shijianBiaodan.danzhengHash"
                placeholder="上传单证后自动回填 SHA-256"
                class="sy-dengkuan"
              />
            </el-form-item>
            <el-form-item label="备注">
              <el-input v-model="shijianBiaodan.beizhu" type="textarea" :rows="2" placeholder="选填，如检验结果、温度记录等" />
            </el-form-item>
            <el-form-item class="sy-jianju-shang">
              <el-button type="primary" :loading="shijianTijiaoZhong" @click="tijiaoShijian">
                <el-icon class="el-icon--left"><Lock /></el-icon>签名并上链
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <!-- 单证存证 -->
      <el-col :span="12">
        <el-card class="sy-kapian sy-kapian-man">
          <template #header>
            <div class="sy-mokuaitoubu">
              <div class="sy-kapian-tou">
                <span class="sy-tou-tubiao sy-tou-cheng"><el-icon :size="16"><Document /></el-icon></span>
                <span class="sy-mokuaibiaoti">② 电子单证存证</span>
              </div>
              <el-button link type="primary" size="small" :loading="danzhengJiazaiZhong" @click="jiazaiDanzheng">
                <el-icon class="el-icon--left"><Refresh /></el-icon>刷新
              </el-button>
            </div>
          </template>
          <el-upload
            class="sy-shangchuan"
            drag
            :show-file-list="false"
            :http-request="shangchuanDanzheng"
          >
            <el-icon class="el-icon--upload" :size="38"><UploadFilled /></el-icon>
            <div class="el-upload__text">拖拽单证到此处，或 <em>点击上传</em></div>
            <template #tip>
              <div class="el-upload__tip">支持 PDF / 图片 / 表格，单文件不超过 10MB，上传后自动生成 SHA-256 指纹</div>
            </template>
          </el-upload>
          <div v-if="zuijinDanzheng" class="sy-chenggong-tiao">
            <el-icon :size="14"><CircleCheckFilled /></el-icon>
            <span>已存证：{{ zuijinDanzheng.danzhengMingcheng }}</span>
            <code class="sy-dengkuan">{{ syDuanHaxi(zuijinDanzheng.danzhengHash, 10, 8) }}</code>
          </div>
          <el-table :data="danzhengLiebiao" height="230" empty-text="暂无单证存证记录" class="sy-jianju-shang" size="small">
            <el-table-column prop="danzhengMingcheng" label="文件名" min-width="130" show-overflow-tooltip />
            <el-table-column label="SHA-256" min-width="120">
              <template #default="{ row }">
                <span class="sy-dengkuan sy-haxi-wenben" :title="row.danzhengHash">
                  {{ syDuanHaxi(row.danzhengHash, 8, 6) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="大小" width="76">
              <template #default="{ row }">{{ syGeshihuaWenjianDaxiao(row.wenjianDaxiao) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="70" align="center">
              <template #default="{ row }">
                <el-link :href="pinjieXiazaiDizhi(row.danzhengBianhao)" target="_blank" type="primary">
                  <el-icon :size="13"><Download /></el-icon> 下载
                </el-link>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <!-- 商品档案 -->
      <el-col :span="12">
        <el-card class="sy-kapian sy-kapian-man">
          <template #header>
            <div class="sy-mokuaitoubu">
              <div class="sy-kapian-tou">
                <span class="sy-tou-tubiao sy-tou-lv"><el-icon :size="16"><Box /></el-icon></span>
                <span class="sy-mokuaibiaoti">已建档商品批次</span>
              </div>
              <el-tag size="small" type="info" effect="plain">{{ shangpinLiebiao.length }} 条</el-tag>
            </div>
          </template>
          <el-table :data="shangpinLiebiao" height="360" empty-text="暂无商品档案，请先完成建档" size="small">
            <el-table-column prop="suyuanMa" label="溯源码" min-width="140">
              <template #default="{ row }">
                <span class="sy-suyuan-ma">{{ row.suyuanMa }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="shangpinMingcheng" label="商品名称" min-width="130" show-overflow-tooltip />
            <el-table-column prop="yuanchandi" label="原产国" width="100" />
            <el-table-column label="建档时间" width="150">
              <template #default="{ row }">
                <span class="sy-shijian">{{ syGeshihuaShijian(row.chuangjianShijian) }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.sy-buzhou {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border-radius: 12px;
  border: 1px solid var(--sy-kapian-biankuang);
  background: var(--sy-kapian-beijing);
  backdrop-filter: blur(14px);
}

.sy-buzhou-xiang {
  display: flex;
  align-items: center;
  gap: 9px;
  white-space: nowrap;
}

.sy-buzhou-hao {
  width: 23px;
  height: 23px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(140deg, #4facfe, #007aff);
  box-shadow: 0 3px 9px rgba(0, 122, 255, 0.28);
}

.sy-buzhou-wenzi {
  font-size: 12px;
  font-weight: 550;
  color: var(--sy-zhuzi);
}

.sy-buzhou-xian {
  flex: 1;
  height: 1px;
  background: repeating-linear-gradient(90deg, rgba(0, 122, 255, 0.35) 0 5px, transparent 5px 10px);
}

.sy-kapian-tou {
  display: flex;
  align-items: center;
  gap: 9px;
}

.sy-tou-tubiao {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

.sy-tou-lan { color: #007aff; background: rgba(0, 122, 255, 0.1); }
.sy-tou-zi { color: #7c3aed; background: rgba(124, 58, 237, 0.1); }
.sy-tou-cheng { color: #f59e0b; background: rgba(245, 158, 11, 0.12); }
.sy-tou-lv { color: #16a34a; background: rgba(22, 163, 74, 0.1); }

.sy-tishi-tiao,
.sy-juese-tishi {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 9px 11px;
  border-radius: 8px;
  font-size: 10px;
  line-height: 1.6;
  color: #0062cc;
  background: rgba(0, 122, 255, 0.065);
}

.sy-juese-tishi {
  margin: -6px 0 14px 90px;
  color: #7c3aed;
  background: rgba(124, 58, 237, 0.07);
}

.sy-shangchuan {
  padding: 4px 0;
}

.sy-shangchuan :deep(.el-upload) {
  background: rgba(0, 122, 255, 0.025);
  border: 1px dashed rgba(0, 122, 255, 0.3);
  border-radius: 12px;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.sy-shangchuan :deep(.el-upload:hover) {
  border-color: #007aff;
  background: rgba(0, 122, 255, 0.055);
}

.sy-shangchuan :deep(.el-upload__tip) {
  font-size: 10px;
  color: var(--sy-cizi);
}

.sy-chenggong-tiao {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding: 9px 11px;
  border-radius: 8px;
  font-size: 11px;
  color: #1a8f34;
  background: rgba(40, 205, 65, 0.09);
}

.sy-chenggong-tiao code {
  margin-left: auto;
  font-size: 10px;
}

.sy-haxi-wenben {
  font-size: 10px;
  color: #0062cc;
}

.sy-suyuan-ma {
  font-weight: 600;
  color: var(--el-color-primary);
  font-size: 11px;
}

.sy-shijian {
  font-size: 10px;
  color: var(--sy-cizi);
}
</style>
