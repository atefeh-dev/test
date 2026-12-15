import type { Directive } from 'vue'

// The Persian for the text the demos show, so the fa frames of the playground read as Persian and
// show the typeface and the direction as users get them. `ui` has no i18n and its demos take
// plain strings, so the translation is done here, once, on what each fa frame renders. Only whole
// strings are translated: text that is not in the table stays as written.
const translations: Record<string, string> = {
  'Start Here': 'شروع از اینجا',
  'Assigned to me': 'واگذارشده به من',
  Notifications: 'اعلان‌ها',
  Documents: 'اسناد',
  Forms: 'فرم‌ها',
  Templates: 'قالب‌ها',
  Automation: 'خودکارسازی',
  Workflows: 'گردش‌کارها',
  Insights: 'بینش‌ها',
  Settings: 'تنظیمات',
  Limited: 'محدود',
  '6 New': '۶ مورد جدید',
  '12 New': '۱۲ مورد جدید',
  Pinned: 'سنجاق‌شده‌ها',
  Records: 'رکوردها',
  People: 'افراد',
  Company: 'شرکت',
  Product: 'محصول',
  Service: 'خدمت',
  'Government List': 'فهرست دولتی',
  'Add record list': 'افزودن فهرست رکوردها',
  'Manage record lists': 'مدیریت فهرست رکوردها',
  Binders: 'زونکن',
  'Financials Documents': 'اسناد مالی',
  Profile: 'نمایه',
  'MohammadAli Hariri': 'محمدعلی حریری',
  'Ali Hariri': 'علی حریری',
  'MohammadAli Hariri, profile': 'نمایه محمدعلی حریری',
  Administrator: 'مدیر سامانه',
  Exit: 'خروج',
  Main: 'منوی اصلی',
  'Page navigation': 'پیمایش صفحه',
  'Expand sidebar': 'باز کردن نوار کناری',
  'Collapse sidebar': 'بستن نوار کناری',
  Administration: 'مدیریت سامانه',
  Accounts: 'حساب‌ها',
  System: 'سامانه',
  Users: 'کاربران',
  Workspaces: 'فضاهای کاری',
  Plans: 'طرح‌ها',
  Subscriptions: 'اشتراک‌ها',
  Billing: 'صورتحساب',
  Support: 'پشتیبانی',
  Features: 'قابلیت‌ها',
  General: 'عمومی',
  'Access Control': 'کنترل دسترسی',
  Localization: 'بومی‌سازی',
  Communications: 'ارتباطات',
  Integrations: 'یکپارچه‌سازی‌ها',
  'System Health': 'سلامت سامانه',
  'Audit Logs': 'گزارش‌های حسابرسی',
  'Management section': 'بخش مدیریت',
  'Accounts Management': 'مدیریت حساب‌ها',
  'Product Management': 'مدیریت محصول',
  'Accounts Management pages': 'صفحه‌های مدیریت حساب‌ها',
  'Product Management pages': 'صفحه‌های مدیریت محصول',
  'System Management pages': 'صفحه‌های مدیریت سامانه',
  'System Management': 'مدیریت سامانه',
  'Manage users, Billings workspaces, and subscriptions.':
    'مدیریت کاربران، فضاهای کاری، صورت‌حساب‌ها و اشتراک‌ها.',
  'Manage product features, resources, and shared content.':
    'مدیریت قابلیت‌ها، منابع و محتوای مشترک محصول.',
  'Manage system-wide settings, security, and services.': 'مدیریت تنظیمات، امنیت و خدمات سامانه.',
  Home: 'خانه',
  Guide: 'راهنما',
  Instruction: 'راهنما',
  Ask: 'پرسش',
  Adobe: 'ادوبی',
  'Toggle side panel': 'باز و بسته کردن پنل کناری',
  'Page content': 'محتوای صفحه',
  'Insert your alert title here!': 'عنوان هشدار را اینجا وارد کنید',
  'Insert your description here.': 'توضیحات را اینجا وارد کنید',
  Dismiss: 'بستن',
  Upgrade: 'ارتقا',
  'Where would you like to start?': 'از کجا می‌خواهید شروع کنید؟',
  'Here are a few things you can do in your workspace.':
    'چند کاری که می‌توانید در فضای کاری خود انجام دهید:',
  'See what you can do here': 'با کارهایی که می‌توانید اینجا انجام دهید آشنا شوید',
  'We create Doclast to simplify the document management workflow.':
    'داک‌لست را برای ساده‌سازی گردش‌کار مدیریت اسناد ساخته‌ایم.',
  'Explore templates': 'مرور قالب‌ها',
  'Find ready to use templates for your work.': 'قالب‌های آماده برای کارتان را پیدا کنید.',
  Browse: 'مرور',
  'Create a document': 'ایجاد سند',
  'Create your first document using a template.':
    'نخستین سند خود را با استفاده از یک قالب ایجاد کنید.',
  Create: 'ایجاد',
  'Add an individual': 'افزودن یک فرد',
  'Add someone you work with to your contacts.': 'یکی از همکارانتان را به مخاطبان خود اضافه کنید.',
  Add: 'افزودن',
  'Add an organization': 'افزودن یک سازمان',
  'Add a company or organization to your contacts.':
    'یک شرکت یا سازمان را به مخاطبان خود اضافه کنید.',
  'Create an invoice': 'ایجاد صورتحساب',
  'Prepare an invoice for your products or services.':
    'برای محصولات یا خدماتتان صورتحساب آماده کنید.',
  Close: 'بستن',
  'As a link': 'به‌صورت پیوند',
  'mirrors in RTL': 'در راست‌به‌چپ وارونه می‌شود',
  'How to videos': 'ویدیوهای آموزشی',
  'How to create a new document': 'روش ایجاد سند جدید',
  'How to create a document': 'روش ایجاد سند',
  'Here we’ll show how to choose a template and create a document based on it.':
    'در اینجا روش انتخاب قالب و ایجاد سند بر پایه آن را نشان می‌دهیم.',
  'Here you can see how to create a document from templates.':
    'در اینجا روش ایجاد سند با استفاده از قالب‌ها را می‌بینید.',
  Section: 'بخش',
  Demo: 'نمونه',
  'Simulate new task': 'شبیه‌سازی کار جدید',
  Reset: 'بازنشانی',
}

const ATTRIBUTES = ['aria-label', 'aria-description', 'placeholder']

// A string is translated whole; a counter (`Assigned to me: 16`) keeps its value.
const translate = (text: string) => {
  const trimmed = text.trim()
  const persian = translations[trimmed]

  if (persian) return text.replace(trimmed, persian)

  const [, label, value] = trimmed.match(/^(.+): (\d+)$/) ?? []

  return label && translations[label] ? `${translations[label]}: ${value}` : text
}

const localize = (root: HTMLElement) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const translated = translate(node.nodeValue ?? '')

    if (translated !== node.nodeValue) node.nodeValue = translated
  }

  root.querySelectorAll<HTMLElement>('*').forEach((element) => {
    for (const name of ATTRIBUTES) {
      const value = element.getAttribute(name)
      const translated = value && translate(value)

      if (translated && translated !== value) element.setAttribute(name, translated)
    }
  })
}

const observers = new WeakMap<HTMLElement, MutationObserver>()

/** `v-localize-fa="frame.lang"`: translates what the element renders, and what it renders later. */
export const vLocalizeFa: Directive<HTMLElement, string> = {
  mounted(element, { value }) {
    if (value !== 'fa') return

    localize(element)

    const observer = new MutationObserver(() => localize(element))

    observer.observe(element, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ATTRIBUTES,
    })
    observers.set(element, observer)
  },
  unmounted(element) {
    observers.get(element)?.disconnect()
    observers.delete(element)
  },
}
