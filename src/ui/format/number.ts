const PERSIAN = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩'

export const toPersianDigits = (value: string | number): string =>
  String(value).replace(/\d/g, (digit) => PERSIAN[Number(digit)] ?? digit)

export const toLatinDigits = (value: string): string =>
  value
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_INDIC.indexOf(digit)))

export const formatNumber = (value: number, locale: string): string =>
  new Intl.NumberFormat(locale).format(value)
