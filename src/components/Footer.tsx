"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  Mail, 
  Phone, 
  MapPin,
  ArrowUp
} from "lucide-react"

export default function Footer() {
  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <footer className="bg-muted/50 border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">A</span>
              </div>
              <span className="font-bold text-xl">Autoparts</span>
            </div>
            <p className="text-sm text-muted-foreground">
              The premier marketplace for automotive parts and accessories. 
              Connect buyers and sellers in the automotive community.
            </p>
            <div className="flex space-x-2">
              <Button variant="outline" size="icon">
                <Facebook className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Twitter className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Instagram className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-semibold">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Browse Listings
                </Link>
              </li>
              <li>
                <Link href="/new" className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Sell Parts
                </Link>
              </li>
              <li>
                <Link href="/auth" className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Searches */}
          <div className="space-y-4">
            <h3 className="font-semibold">Popular Searches</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/?search=engine" className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Engine Parts
                </Link>
              </li>
              <li>
                <Link href="/?search=transmission" className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Transmission
                </Link>
              </li>
              <li>
                <Link href="/?search=headlight" className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Headlights
                </Link>
              </li>
              <li>
                <Link href="/?search=brake" className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Brake Parts
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Brands */}
          <div className="space-y-4">
            <h3 className="font-semibold">Popular Brands</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/?search=BMW" className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  BMW Parts
                </Link>
              </li>
              <li>
                <Link href="/?search=Toyota" className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Toyota Parts
                </Link>
              </li>
              <li>
                <Link href="/?search=Honda" className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Honda Parts
                </Link>
              </li>
              <li>
                <Link href="/?search=Nissan" className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Nissan Parts
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-semibold">Contact</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">support@autoparts.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">(555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Los Angeles, CA</span>
              </div>
            </div>
            
            {/* Newsletter */}
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Newsletter</h4>
              <div className="flex space-x-2">
                <Input 
                  placeholder="Enter email" 
                  className="text-sm"
                  type="email"
                />
                <Button size="sm">Subscribe</Button>
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-8" />

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <span>© 2024 Autoparts. All rights reserved.</span>
            <Link href="/privacy" className="hover:text-foreground transition-colors cursor-pointer">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors cursor-pointer">
              Terms of Service
            </Link>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={scrollToTop}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowUp className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </footer>
  )
}
