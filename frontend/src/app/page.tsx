import Link from 'next/link';
import { Shield, Users, FileText, BarChart3, ArrowRight } from 'lucide-react';

export default function HomePage() {
    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-primary-800"></div>
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm mb-8">
                            <Shield className="w-10 h-10 text-white" />
                        </div>

                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
                            Ijtimoiy Yordam Tizimi
                        </h1>

                        <p className="text-xl text-primary-100 max-w-2xl mx-auto mb-10">
                            Ijtimoiy yordamga muhtoj oilalarni ro'yxatga olish, holat baholash va
                            yordam taqsimlash jarayonlarini boshqarish uchun yagona platforma
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link href="/login" className="btn bg-white text-primary-600 hover:bg-primary-50 px-8 py-3 text-lg shadow-xl">
                                Tizimga kirish
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </Link>
                            <Link href="/register" className="btn border-2 border-white/30 text-white hover:bg-white/10 px-8 py-3 text-lg">
                                Ro'yxatdan o'tish
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-slate-800 mb-4">
                            Tizim imkoniyatlari
                        </h2>
                        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                            Barcha jarayonlarni raqamlashtirish va shaffoflikni ta'minlash
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {/* Feature 1 */}
                        <div className="glass-card rounded-xl p-6 card-hover">
                            <div className="w-12 h-12 rounded-lg gradient-primary flex items-center justify-center mb-4">
                                <Users className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-800 mb-2">
                                Oilalar reyestri
                            </h3>
                            <p className="text-slate-600 text-sm">
                                Barcha muhtoj oilalarning yagona elektron bazasi
                            </p>
                        </div>

                        {/* Feature 2 */}
                        <div className="glass-card rounded-xl p-6 card-hover">
                            <div className="w-12 h-12 rounded-lg gradient-success flex items-center justify-center mb-4">
                                <FileText className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-800 mb-2">
                                Arizalar boshqaruvi
                            </h3>
                            <p className="text-slate-600 text-sm">
                                Arizalarni qabul qilish va ko'rib chiqish jarayoni
                            </p>
                        </div>

                        {/* Feature 3 */}
                        <div className="glass-card rounded-xl p-6 card-hover">
                            <div className="w-12 h-12 rounded-lg gradient-warning flex items-center justify-center mb-4">
                                <BarChart3 className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-800 mb-2">
                                Scoring tizimi
                            </h3>
                            <p className="text-slate-600 text-sm">
                                Oila holatini avtomatik baholash va kategoriyalash
                            </p>
                        </div>

                        {/* Feature 4 */}
                        <div className="glass-card rounded-xl p-6 card-hover">
                            <div className="w-12 h-12 rounded-lg gradient-danger flex items-center justify-center mb-4">
                                <Shield className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-800 mb-2">
                                Audit tizimi
                            </h3>
                            <p className="text-slate-600 text-sm">
                                Barcha amallarning to'liq tarixi va monitoringi
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Section */}
            <div className="py-16 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        <div className="text-center">
                            <div className="text-4xl font-bold text-primary-600 mb-2">1000+</div>
                            <div className="text-slate-600">Ro'yxatga olingan oilalar</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-green-600 mb-2">500+</div>
                            <div className="text-slate-600">Yordam olgan oilalar</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-yellow-600 mb-2">150+</div>
                            <div className="text-slate-600">Mahallalar</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-red-600 mb-2">50+</div>
                            <div className="text-slate-600">Xodimlar</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-slate-800 text-white py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                        <div className="flex items-center mb-4 md:mb-0">
                            <Shield className="w-8 h-8 text-primary-400 mr-3" />
                            <span className="text-lg font-semibold">Ijtimoiy Yordam Tizimi</span>
                        </div>
                        <div className="text-slate-400 text-sm">
                            © 2024 Barcha huquqlar himoyalangan
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
