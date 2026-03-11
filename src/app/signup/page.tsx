import { signup } from '../auth/actions'
import { Card, Button, Input } from '@/components/ui'
import Link from 'next/link'
import { AlertCircle, CarFront } from 'lucide-react'

export default async function SignupPage(
    props: {
        searchParams: Promise<{ error?: string }>
    }
) {
    const searchParams = await props.searchParams;

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-[#0F0F13]">
            <div className="w-full max-w-sm">
                <div className="flex flex-col items-center mb-10">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary to-[#a78bfa] flex items-center justify-center shadow-lg shadow-primary/20 mb-4">
                        <CarFront className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">SalesDrive CRM</h1>
                </div>

                <Card className="p-8 pb-10 border-[#ffffff]/5 bg-[#1a1a24]/90 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                    {/* Subtle gradient accent */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#a78bfa] to-transparent opacity-50" />

                    <h2 className="text-xl font-semibold text-white mb-6 text-center">Create your account</h2>

                    {searchParams?.error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-start">
                            <AlertCircle className="w-4 h-4 mr-2 mt-0.5" />
                            <span>{searchParams.error}</span>
                        </div>
                    )}

                    <form className="space-y-5">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-300 ml-1" htmlFor="email">Email</label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="you@dealership.com"
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-300 ml-1" htmlFor="password">Password</label>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <Button
                            formAction={signup}
                            variant="primary"
                            className="w-full mt-6 h-12 text-md font-medium bg-[#a78bfa] hover:bg-[#a78bfa]/90 text-white"
                        >
                            Sign Up
                        </Button>
                    </form>

                    <p className="mt-8 text-center text-sm text-gray-400">
                        Already have an account?{' '}
                        <Link href="/login" className="font-semibold text-primary hover:text-white transition-colors">
                            Sign in
                        </Link>
                    </p>
                </Card>
            </div>
        </div>
    )
}
