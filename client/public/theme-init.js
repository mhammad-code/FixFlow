// Apply the stored or system palette before the browser paints the page.
let initialTheme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'cream'
try {
  const saved = localStorage.getItem('fixflow-theme')
  if (saved === 'dark' || saved === 'cream') initialTheme = saved
} catch {
  // Keep the system preference when storage is unavailable.
}
document.documentElement.dataset.theme = initialTheme
