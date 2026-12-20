export const metadata = { title: 'Denk', description: 'Denk öğrenci, öğretmen ve veli girişi', icons: {icon:'/img/logo.svg'} };
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="tr"><body>{children}</body></html>;
}
