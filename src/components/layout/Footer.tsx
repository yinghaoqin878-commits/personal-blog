import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <h3 className="text-lg font-semibold text-blue-800 mb-4">QYH's Blog</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              分享技术，记录生活。专注于全栈开发、系统架构与编程思考。
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-4">导航</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-foreground transition-colors">
                  首页
                </Link>
              </li>
              <li>
                <Link href="/category/frontend" className="hover:text-foreground transition-colors">
                  前端开发
                </Link>
              </li>
              <li>
                <Link href="/category/backend" className="hover:text-foreground transition-colors">
                  后端架构
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-foreground transition-colors">
                  关于我
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-4">联系方式</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <a href="mailto:hello@example.com" className="hover:text-foreground transition-colors">
                  hello@example.com
                </a>
              </li>
              <li>
                <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-foreground transition-colors">
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} QYH's Blog. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
