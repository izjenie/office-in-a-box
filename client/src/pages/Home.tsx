import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Globe, Mail, Sparkles, ArrowRight, Zap, Shield, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Home() {
  const [domain, setDomain] = useState("");
  const [checkResult, setCheckResult] = useState<{ available: boolean; domain: string } | null>(null);
  const { user } = useAuth();

  const domainCheckMutation = trpc.domain.check.useMutation({
    onSuccess: (data) => {
      setCheckResult(data);
      if (data.available) {
        toast.success(`${data.domain} tersedia!`);
      } else {
        toast.error(`${data.domain} sudah terdaftar`);
      }
    },
    onError: (error) => {
      toast.error("Gagal mengecek domain: " + error.message);
    },
  });

  const handleDomainCheck = async () => {
    if (!domain) {
      toast.error("Masukkan nama domain terlebih dahulu");
      return;
    }
    
    setCheckResult(null);
    domainCheckMutation.mutate({ domain });
  };

  const handleContinue = () => {
    if (!user) {
      // Not logged in, redirect to login
      window.location.href = getLoginUrl();
    } else if (checkResult?.available) {
      // Logged in and domain available, proceed to setup
      // This will be implemented in the wizard phase
      toast.info("Fitur wizard akan segera hadir");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold text-foreground">Office in a Box</span>
          </div>
          {!user && (
            <Button variant="ghost" onClick={() => window.location.href = getLoginUrl()}>
              Masuk
            </Button>
          )}
          {user && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Halo, {user.name}</span>
              <Button variant="outline" size="sm" onClick={() => window.location.href = getLoginUrl()}>
                Dashboard
              </Button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <div className="container relative">
          <div className="mx-auto max-w-4xl text-center">
            <Badge className="mb-6 bg-primary/10 text-primary hover:bg-primary/20 border-primary/20" variant="outline">
              Kantor Digital Instan
            </Badge>
            <h1 className="mb-6 text-balance font-bold tracking-tight">
              Masukkan Domain. Login Google. Bayar Rp500.000.
            </h1>
            <p className="mb-4 text-xl md:text-2xl text-muted-foreground text-balance">
              Dalam hitungan menit, kantor digital kamu langsung hidup.
            </p>
            <p className="mb-12 text-lg text-muted-foreground max-w-2xl mx-auto text-balance">
              Domain resmi, website profesional, dan email bisnis — semuanya dalam satu paket. Tanpa ribet, tanpa setup manual, tanpa skill teknis.
            </p>

            {/* Domain Input */}
            <div className="mx-auto max-w-2xl">
              <Card className="border-2 shadow-xl">
                <CardContent className="p-6">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <div className="flex-1">
                        <Input
                          type="text"
                          placeholder="namabisnis.com"
                          value={domain}
                          onChange={(e) => {
                            setDomain(e.target.value);
                            setCheckResult(null);
                          }}
                          className="h-12 text-lg"
                          onKeyDown={(e) => e.key === "Enter" && handleDomainCheck()}
                          disabled={domainCheckMutation.isPending}
                        />
                      </div>
                      <Button
                        size="lg"
                        className="h-12 px-8 text-base font-semibold"
                        onClick={handleDomainCheck}
                        disabled={!domain || domainCheckMutation.isPending}
                      >
                        {domainCheckMutation.isPending ? "Mengecek..." : "Cek Ketersediaan"}
                      </Button>
                    </div>

                    {/* Check Result */}
                    {checkResult && (
                      <div className={`flex items-center gap-3 p-4 rounded-lg ${
                        checkResult.available 
                          ? "bg-green-50 border border-green-200 text-green-800" 
                          : "bg-red-50 border border-red-200 text-red-800"
                      }`}>
                        {checkResult.available ? (
                          <>
                            <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
                            <div className="flex-1">
                              <p className="font-semibold">{checkResult.domain} tersedia!</p>
                              <p className="text-sm opacity-90">Domain ini bisa langsung kamu daftarkan</p>
                            </div>
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700 text-white"
                              onClick={handleContinue}
                            >
                              Lanjutkan
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-5 w-5 flex-shrink-0" />
                            <div className="flex-1">
                              <p className="font-semibold">{checkResult.domain} sudah terdaftar</p>
                              <p className="text-sm opacity-90">Coba nama domain lain</p>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Shield className="h-4 w-4" />
                    <span>Login aman dengan Google OAuth</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center mb-16">
            <h2 className="mb-4 font-bold">Kantor Digital Instan, All-in-One</h2>
            <p className="text-lg text-muted-foreground text-balance">
              Semua yang kamu butuhkan untuk memulai bisnis online dalam satu paket lengkap
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            <Card className="border-2 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Globe className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">Domain & Website</CardTitle>
                <CardDescription className="text-base">
                  Domain resmi dan website profesional yang langsung live dengan konten AI-generated
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">Email Bisnis</CardTitle>
                <CardDescription className="text-base">
                  3 akun email profesional dengan 5GB storage per akun untuk komunikasi bisnis
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">Setup Instan</CardTitle>
                <CardDescription className="text-base">
                  Tidak perlu skill teknis, tidak perlu setup manual — semuanya otomatis dalam hitungan menit
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20">
        <div className="container">
          <div className="mx-auto max-w-4xl">
            <div className="text-center mb-12">
              <h2 className="mb-4 font-bold">Harga Transparan, Tanpa Biaya Tersembunyi</h2>
              <p className="text-lg text-muted-foreground">
                Satu paket lengkap untuk semua kebutuhan kantor digital Anda
              </p>
            </div>

            <Card className="border-2 shadow-2xl max-w-2xl mx-auto">
              <CardHeader className="text-center pb-8 pt-8">
                <div className="mb-2">
                  <Badge className="bg-primary text-primary-foreground text-sm px-3 py-1">
                    Paket Lengkap
                  </Badge>
                </div>
                <CardTitle className="text-5xl font-bold mb-2">
                  Rp 500.000
                  <span className="text-2xl font-normal text-muted-foreground">/tahun</span>
                </CardTitle>
                <CardDescription className="text-base">
                  Semua yang Anda butuhkan dalam satu paket
                </CardDescription>
              </CardHeader>
              <CardContent className="pb-8">
                <div className="space-y-4 mb-8">
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">1 Domain (1 tahun)</p>
                      <p className="text-sm text-muted-foreground">Domain resmi dengan DNS managed di Cloudflare</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Website Profesional</p>
                      <p className="text-sm text-muted-foreground">Hosting di Cloudflare Pages dengan editor visual dan konten AI-generated</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">3 Akun Email Bisnis</p>
                      <p className="text-sm text-muted-foreground">5GB per email (total 15GB) di BillionMail</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Setup Otomatis</p>
                      <p className="text-sm text-muted-foreground">DNS, MX, SPF, DKIM, DMARC — semua dikonfigurasi otomatis</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">AI Website Generator</p>
                      <p className="text-sm text-muted-foreground">Konten dan desain dibuat otomatis sesuai bisnis Anda</p>
                    </div>
                  </div>
                </div>

                <Button 
                  size="lg" 
                  className="w-full h-12 text-base font-semibold" 
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                >
                  Mulai Sekarang
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>

                <p className="text-center text-sm text-muted-foreground mt-4">
                  Pembayaran via QRIS • Aktivasi instan
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center mb-16">
            <h2 className="mb-4 font-bold">Cara Kerja</h2>
            <p className="text-lg text-muted-foreground">
              Hanya 3 langkah sederhana untuk mendapatkan kantor digital Anda
            </p>
          </div>

          <div className="mx-auto max-w-4xl">
            <div className="grid gap-8 md:grid-cols-3">
              <div className="text-center">
                <div className="mb-4 mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
                  1
                </div>
                <h3 className="mb-2 text-xl font-semibold">Masukkan Domain</h3>
                <p className="text-muted-foreground">
                  Pilih nama domain yang Anda inginkan, kami akan cek ketersediaannya
                </p>
              </div>

              <div className="text-center">
                <div className="mb-4 mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
                  2
                </div>
                <h3 className="mb-2 text-xl font-semibold">Login & Customize</h3>
                <p className="text-muted-foreground">
                  Login dengan Google, pilih jenis website, dan AI akan generate konten untuk Anda
                </p>
              </div>

              <div className="text-center">
                <div className="mb-4 mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
                  3
                </div>
                <h3 className="mb-2 text-xl font-semibold">Bayar & Live</h3>
                <p className="text-muted-foreground">
                  Bayar Rp500.000 via QRIS, dan kantor digital Anda langsung aktif
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container">
          <Card className="border-2 shadow-xl bg-gradient-to-br from-primary/5 to-accent/5 max-w-4xl mx-auto">
            <CardContent className="p-12 text-center">
              <Clock className="h-12 w-12 text-primary mx-auto mb-6" />
              <h2 className="mb-4 font-bold">Siap Memulai Kantor Digital Anda?</h2>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                Bergabung dengan ribuan bisnis yang sudah mempercayai Office in a Box untuk kebutuhan digital mereka
              </p>
              <Button 
                size="lg" 
                className="h-12 px-8 text-base font-semibold" 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                Mulai Sekarang — Rp500.000/tahun
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 bg-muted/30">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-semibold">Office in a Box</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 Office in a Box. Kantor digital instan untuk semua.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
