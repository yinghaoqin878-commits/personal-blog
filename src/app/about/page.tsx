import { Github, Twitter, Mail, MapPin, Briefcase, GraduationCap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AboutPage() {
  const skills = [
    "JavaScript", "TypeScript", "React", "Next.js", "Vue", "Nuxt", 
    "Node.js", "Express", "NestJS", "Supabase", "PostgreSQL", 
    "Tailwind CSS", "Git", "Docker", "Linux"
  ];

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 max-w-4xl">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Profile Info */}
        <div className="w-full md:w-1/3 space-y-6">
          <div className="bg-white rounded-xl border shadow-sm p-6 text-center">
            <div className="w-32 h-32 mx-auto rounded-full overflow-hidden mb-4 border-4 border-slate-50">
              <img 
                src="https://github.com/shadcn.png" 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="text-2xl font-bold">QYH</h1>
            <p className="text-muted-foreground mt-1 mb-4">全栈开发者</p>
            
            <div className="space-y-3 text-sm text-left mt-6">
              <div className="flex items-center text-muted-foreground">
                <MapPin className="h-4 w-4 mr-3" />
                <span>中国, 深圳</span>
              </div>
              <div className="flex items-center text-muted-foreground">
                <Briefcase className="h-4 w-4 mr-3" />
                <span>Software Engineer @ Tech Co.</span>
              </div>
              <div className="flex items-center text-muted-foreground">
                <GraduationCap className="h-4 w-4 mr-3" />
                <span>计算机科学与技术 本科</span>
              </div>
              <div className="flex items-center text-muted-foreground">
                <Mail className="h-4 w-4 mr-3" />
                <a href="mailto:hello@example.com" className="hover:text-blue-600 transition-colors">
                  hello@example.com
                </a>
              </div>
            </div>

            <div className="flex justify-center space-x-4 mt-6 pt-6 border-t">
              <a href="https://github.com" target="_blank" rel="noreferrer" className="text-slate-600 hover:text-slate-900 transition-colors">
                <Github className="h-6 w-6" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-slate-600 hover:text-blue-400 transition-colors">
                <Twitter className="h-6 w-6" />
              </a>
            </div>
          </div>
        </div>

        {/* Detailed Content */}
        <div className="w-full md:w-2/3 space-y-8">
          <section className="bg-white rounded-xl border shadow-sm p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-4">关于我</h2>
            <div className="prose text-slate-700 space-y-4">
              <p>
                你好！我是 QYH，一名热爱技术的全栈开发者。我对 Web 开发、系统架构和开源技术充满热情。
              </p>
              <p>
                在这个博客中，我会分享我在开发过程中遇到的问题、学习到的新知识以及对技术的一些思考。
                我坚信"教是最好的学"，通过输出技术文章不仅能帮助他人，也能加深自己对技术的理解。
              </p>
              <p>
                除了编程，我还喜欢阅读、摄影和徒步。如果你对我的文章感兴趣，或者有任何问题，欢迎通过邮件与我联系。
              </p>
            </div>
          </section>

          <section className="bg-white rounded-xl border shadow-sm p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-6">技术栈</h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="px-3 py-1.5 text-sm">
                  {skill}
                </Badge>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-xl border shadow-sm p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-6">项目经验</h2>
            <div className="space-y-6">
              <div className="border-l-2 border-blue-500 pl-4 pb-2">
                <h3 className="text-lg font-semibold">个人技术博客</h3>
                <p className="text-sm text-muted-foreground mb-2">2024 - 至今</p>
                <p className="text-slate-700">
                  基于 Next.js 14、Tailwind CSS 和 Supabase 开发的全栈博客系统。实现了服务端渲染、
                  静态生成、Markdown 解析、用户认证等功能。
                </p>
              </div>
              <div className="border-l-2 border-slate-200 pl-4 pb-2">
                <h3 className="text-lg font-semibold">开源组件库</h3>
                <p className="text-sm text-muted-foreground mb-2">2023 - 2024</p>
                <p className="text-slate-700">
                  基于 React 和 Radix UI 开发的企业级 UI 组件库。包含 30+ 常用组件，
                  支持自定义主题、暗黑模式和国际化。
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}