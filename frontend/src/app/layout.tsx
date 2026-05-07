import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
    subsets: ['latin', 'cyrillic'],
    variable: '--font-inter',
})

export const metadata: Metadata = {
    title: 'Ijtimoiy Yordam Tizimi',
    description: 'Ijtimoiy yordamga muhtoj oilalarni boshqarish tizimi',
    keywords: ['ijtimoiy yordam', 'oila', 'ariza', 'mahalla'],
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="uz">
            <body className={`${inter.variable} font-sans antialiased`}>
                {children}
            </body>
        </html>
    )
}
