"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Auth } from "@supabase/auth-ui-react"
import { ThemeSupa } from "@supabase/auth-ui-shared"
import { createClient } from "@/lib/supabase-browser"
import { useAuth } from "@/hooks/use-auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function AuthPage() {
  const router = useRouter()
  const supabase = createClient()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (user && !loading) {
      router.push('/listings')
    }
  }, [user, loading, router])

  return (
    <div className="flex items-center justify-center bg-background p-4 min-h-[calc(100vh-8rem)]">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Welcome to Autoparts</CardTitle>
          <CardDescription>
            Sign in to your account or create a new one
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Auth
            supabaseClient={supabase}
            appearance={{
              theme: ThemeSupa,
              variables: {
                default: {
                  colors: {
                    brand: 'hsl(var(--primary))',
                    brandAccent: 'hsl(var(--primary))',
                    brandButtonText: 'hsl(var(--primary-foreground))',
                    defaultButtonBackground: 'hsl(var(--secondary))',
                    defaultButtonBackgroundHover: 'hsl(var(--secondary))',
                    defaultButtonBorder: 'hsl(var(--border))',
                    defaultButtonText: 'hsl(var(--foreground))',
                    dividerBackground: 'hsl(var(--border))',
                    inputBackground: 'hsl(var(--background))',
                    inputBorder: 'hsl(var(--border))',
                    inputBorderHover: 'hsl(var(--border))',
                    inputBorderFocus: 'hsl(var(--ring))',
                    inputText: 'hsl(var(--foreground))',
                    inputLabelText: 'hsl(var(--foreground))',
                    inputPlaceholder: 'hsl(var(--muted-foreground))',
                    messageText: 'hsl(var(--muted-foreground))',
                    messageTextDanger: 'hsl(var(--destructive))',
                    anchorTextColor: 'hsl(var(--primary))',
                    anchorTextHoverColor: 'hsl(var(--primary))',
                  },
                  space: {
                    spaceSmall: '0.5rem',
                    spaceMedium: '1rem',
                    spaceLarge: '1.5rem',
                    labelBottomMargin: '0.5rem',
                    anchorBottomMargin: '0.5rem',
                    emailInputSpacing: '0.5rem',
                    socialAuthSpacing: '0.5rem',
                    buttonPadding: '0.5rem 1rem',
                    inputPadding: '0.5rem 0.75rem',
                  },
                  fontSizes: {
                    baseBodySize: '0.875rem',
                    baseInputSize: '0.875rem',
                    baseLabelSize: '0.875rem',
                    baseButtonSize: '0.875rem',
                  },
                  fonts: {
                    bodyFontFamily: 'var(--font-geist-sans)',
                    buttonFontFamily: 'var(--font-geist-sans)',
                    inputFontFamily: 'var(--font-geist-sans)',
                    labelFontFamily: 'var(--font-geist-sans)',
                  },
                  borderWidths: {
                    buttonBorderWidth: '1px',
                    inputBorderWidth: '1px',
                  },
                  radii: {
                    borderRadiusButton: '0.375rem',
                    buttonBorderRadius: '0.375rem',
                    inputBorderRadius: '0.375rem',
                  },
                },
              },
            }}
            providers={[]}
            redirectTo={`${typeof window !== 'undefined' ? window.location.origin : ''}/listings`}
            onlyThirdPartyProviders={false}
            view="sign_in"
            showLinks={true}
          />
        </CardContent>
      </Card>
    </div>
  )
}