import { theme, type ThemeConfig } from 'antd'

/**
 * Тема по образцу «Пульса» РТУ МИРЭА: тёмный алгоритм Ant Design, шрифт Onest.
 * Значения сняты с pulse.mirea.ru, см. docs/design/pulse-style.md.
 */
export const pulseTheme: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  cssVar: { key: 'otklik' },
  token: {
    colorPrimary: '#1668dc',
    colorSuccess: '#49aa19',
    colorWarning: '#d89614',
    colorError: '#dc4446',
    colorInfo: '#1668dc',
    colorBgBase: '#000000',
    colorBgLayout: '#141414',
    colorBgContainer: '#141414',
    colorBgElevated: '#1f1f1f',
    colorBorder: '#424242',
    colorBorderSecondary: '#303030',
    colorText: 'rgba(255, 255, 255, 0.85)',
    colorTextSecondary: 'rgba(255, 255, 255, 0.45)',
    fontFamily:
      "Onest, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif",
    fontSize: 14,
    borderRadius: 6,
  },
  components: {
    Card: { borderRadiusLG: 12, colorBgContainer: '#141414' },
    Button: { controlHeight: 40, borderRadius: 8, fontSize: 16, controlHeightLG: 48, fontSizeLG: 16 },
    Tag: { borderRadiusSM: 4 },
    Input: { controlHeight: 40, borderRadius: 8 },
    Select: { controlHeight: 40, borderRadius: 8 },
    Segmented: { borderRadius: 8 },
    Modal: { contentBg: '#1f1f1f', headerBg: '#1f1f1f' },
  },
}

/** Градиенты плиток сервисов, как на главной «Пульса». */
export const tileGradients = {
  purple: 'linear-gradient(rgb(146, 84, 222) 0%, rgb(83, 29, 171) 100%)',
  orange: 'linear-gradient(rgb(255, 175, 62) 0%, rgb(237, 94, 5) 100%)',
  teal: 'linear-gradient(rgba(54, 207, 201, 0.75) 0%, rgba(8, 151, 156, 0.75) 100%)',
  lime: 'linear-gradient(rgb(186, 230, 55) 0%, rgb(124, 179, 5) 100%)',
  red: 'linear-gradient(rgb(255, 95, 95) 0%, rgb(190, 25, 35) 100%)',
  blue: 'linear-gradient(rgb(64, 150, 255) 0%, rgb(22, 80, 200) 100%)',
} as const

export type TileColor = keyof typeof tileGradients
