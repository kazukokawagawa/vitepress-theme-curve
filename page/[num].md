---
aside: false
padding: false
---

<script setup>
import { useData } from "vitepress"
import Home from "@/views/Home.vue"

const { params } = useData();
</script>

<Home v-if="params?.num" :showHeader="false" :page="Number(params?.num ?? 1)" />
