---
title: 分类
aside: false
padding: false
---

<script setup>
import { onMounted } from "vue";
import { useData } from "vitepress";
import Home from "@/views/Home.vue";

const { params, site } = useData();

onMounted(() => {
  const name = params.value?.name;
  if (name) document.title = `分类：${name} | ${site.value.title}`;
});
</script>

<Home
  v-if="params?.name && params?.num"
  :showHeader="false"
  :showCategories="params?.name"
  :page="Number(params?.num ?? 1)"
/>
