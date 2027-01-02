<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import LocaleLink from '@/components/LocaleLink.vue'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { usePageSeo } from '@/composables/use-page-seo'

const { t } = useI18n()
usePageSeo({ title: t('notFound.title'), description: t('notFound.description') })
</script>

<template>
  <Card class="max-w-md">
    <CardHeader>
      <CardTitle as="h1">{{ t('notFound.title') }}</CardTitle>
      <CardDescription>{{ t('notFound.description') }}</CardDescription>
    </CardHeader>
    <CardContent>
      <LocaleLink to="/">
        <Button as="span">{{ t('notFound.back') }}</Button>
      </LocaleLink>
    </CardContent>
  </Card>
</template>
