<script setup lang="ts">
import { ref } from "vue";
import { generatePassword } from "random-pwd-gen";
const secret = ref("");
</script>
<template>
  <button type="button" @click="secret = generatePassword()">Generate</button
  ><output>{{ secret }}</output>
</template>
