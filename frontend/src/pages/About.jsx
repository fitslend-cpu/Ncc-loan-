import { Link } from 'react-router-dom'
import { Shield, Zap, Users, Star, Target, TrendingUp, ArrowRight, CheckCircle2 } from 'lucide-react'

const values = [
  { icon: Shield, title: 'Trust & Transparency', desc: 'We believe in clear terms, fair rates, and no hidden fees. What you see is what you pay.' },
  { icon: Zap, title: 'Speed & Efficiency', desc: 'Technology-driven processes mean faster approvals and instant disbursements, 24/7.' },
  { icon: Users, title: 'Customer First', desc: 'Every decision we make starts with our customers\' needs. Your financial wellbeing is our priority.' },
  { icon: Star, title: 'Innovation', desc: 'We continuously improve our products and services to better serve the Nigerian market.' },
]

const team = [
  { name: 'Adebayo Olawale', role: 'Founder & CEO', bio: 'Former banker with 15+ years in consumer lending. Passionate about financial inclusion in Nigeria.' },
  { name: 'Fatima Ibrahim', role: 'Chief Operating Officer', bio: 'Operations expert with experience scaling fintech startups across West Africa.' },
  { name: 'Chinedu Eze', role: 'Chief Technology Officer', bio: 'Software engineer specializing in secure, scalable financial systems and data protection.' },
  { name: 'Aisha Bello', role: 'Head of Risk & Compliance', bio: 'Risk management professional with deep knowledge of CBN regulations and credit bureau operations.' },
]

const milestones = [
  { year: '2022', title: 'Company Founded', desc: 'NCC Loan established with CBN license approval' },
  { year: '2023', title: 'Platform Launch', desc: 'Mobile app and web platform launched to public' },
  { year: '2023', title: '10,000 Customers', desc: 'Reached 10,000 registered users in first 6 months' },
  { year: '2024', title: '₦1B Disbursed', desc: 'Crossed ₦1 billion in total loans disbursed' },
  { year: '2024', title: 'Product Expansion', desc: 'Launched Business Boost and Asset Finance products' },
  { year: '2025', title: '50,000+ Customers', desc: 'Growing community of satisfied borrowers across Nigeria' },
]

export function About() {
  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="container-custom py-8">
        {/* Hero */}
        <section className="relative py-16 md:py-24 bg-gradient-to-b from-primary-50 via-white to-white overflow-hidden mb-16">
          <div className="absolute inset-0 hero-pattern opacity-50" aria-hidden="true" />
          <div className="relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 px-4 py-2 rounded-full text-body-sm font-medium mb-6">
                <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
                Licensed by CBN • Secured with 256-bit encryption
              </div>
              <h1 className="text-display-xl font-heading font-bold text-gray-900 mb-6 text-balance">
                Building Financial Freedom for Every Nigerian
              </h1>
              <p className="text-body-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                NCC Loan is Nigeria's leading digital lending platform, providing fast, secure, and transparent loans to individuals and businesses. 
                We're on a mission to make credit accessible to everyone.
              </p>
              <Link to="/apply-loan" className="btn-primary btn-xl inline-flex">
                Get Your Loan Now
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="mb-16">
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="card-padded">
              <div className="w-14 h-14 rounded-xl bg-primary-100 flex items-center justify-center mb-6">
                <Target className="w-7 h-7 text-primary-600" />
              </div>
              <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">Our Mission</h2>
              <p className="text-body-lg text-gray-600">
                To provide accessible, affordable, and transparent credit solutions that empower Nigerians to achieve their financial goals and improve their quality of life.
              </p>
            </div>
            <div className="card-padded">
              <div className="w-14 h-14 rounded-xl bg-green-100 flex items-center justify-center mb-6">
                <TrendingUp className="w-7 h-7 text-green-600" />
              </div>
              <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">Our Vision</h2>
              <p className="text-body-lg text-gray-600">
                To become Nigeria's most trusted and inclusive digital lending platform, serving millions of customers with innovative financial products tailored to their needs.
              </p>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="mb-16">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-display-lg font-heading font-bold text-gray-900 mb-4">Our Core Values</h2>
            <p className="text-body-lg text-gray-600">The principles that guide everything we do</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <div key={index} className="card-padded text-center">
                <div className="w-14 h-14 rounded-xl bg-primary-100 flex items-center justify-center mx-auto mb-4">
                  <value.icon className="w-7 h-7 text-primary-600" />
                </div>
                <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-2">{value.title}</h3>
                <p className="text-body text-gray-600">{value.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Milestones */}
        <section className="mb-16">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-display-lg font-heading font-bold text-gray-900 mb-4">Our Journey</h2>
            <p className="text-body-lg text-gray-600">Key milestones in our growth</p>
          </div>
          
          <div className="relative max-w-3xl mx-auto">
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200" />
            {milestones.map((milestone, index) => (
              <div key={index} className="relative flex items-start gap-6 mb-10">
                <div className="flex-shrink-0 relative z-10">
                  <div className="w-16 h-16 rounded-full bg-primary-600 flex items-center justify-center border-4 border-white shadow-lg">
                    <span className="text-white font-heading font-bold text-sm">{milestone.year}</span>
                  </div>
                </div>
                <div className="flex-1 pt-2">
                  <h3 className="font-heading font-semibold text-heading-lg text-gray-900">{milestone.title}</h3>
                  <p className="text-body text-gray-600 mt-1">{milestone.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Team */}
        <section className="mb-16">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-display-lg font-heading font-bold text-gray-900 mb-4">Leadership Team</h2>
            <p className="text-body-lg text-gray-600">Experienced professionals committed to your financial success</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, index) => (
              <div key={index} className="card-padded text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center mx-auto mb-4 text-white font-heading font-bold text-2xl">
                  {member.name.split(' ').map(n => n[0]).join('')}
                </div>
                <h3 className="font-heading font-semibold text-heading-lg text-gray-900">{member.name}</h3>
                <p className="text-primary-600 font-medium mb-3">{member.role}</p>
                <p className="text-body-sm text-gray-600">{member.bio}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="bg-primary-600 text-white rounded-3xl p-8 md:p-12">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-display-lg font-heading font-bold mb-4">Why Choose NCC Loan?</h2>
            <p className="text-body-lg text-primary-100 mb-10 max-w-2xl mx-auto">
              Join 50,000+ Nigerians who trust us for their financial needs. 
              Fast, secure, and transparent lending with a human touch.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 mb-10">
              {[
                { icon: Zap, title: 'Instant Approval', desc: 'Minutes, not days' },
                { icon: Shield, title: 'Bank-Grade Security', desc: '256-bit encryption' },
                { icon: Users, title: 'No Collateral', desc: 'Up to ₦2M unsecured' },
              ].map((feature, index) => (
                <div key={index} className="text-center">
                  <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="w-7 h-7" />
                  </div>
                  <h3 className="font-heading font-semibold text-heading-md mb-2">{feature.title}</h3>
                  <p className="text-body-sm text-primary-100">{feature.desc}</p>
                </div>
              ))}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/apply-loan" className="btn bg-white text-primary-600 hover:bg-primary-50 btn-xl">
                Apply for a Loan
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/contact" className="btn border-2 border-white text-white hover:bg-white/10 btn-xl">
                Contact Us
              </Link>
            </div>
          </div>
        </section>

        {/* Regulatory Badges */}
        <section className="mt-16 text-center">
          <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-6">Licensed & Regulated</h3>
          <div className="flex flex-wrap items-center justify-center gap-6 text-gray-600">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-green-500" />
              <span className="font-medium text-gray-900">CBN Licensed</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-blue-500" />
              <span className="font-medium text-gray-900">NDPR Compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400 fill-current" />
              <span className="font-medium text-gray-900">4.8★ (2,500+ reviews)</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-500" />
              <span className="font-medium text-gray-900">50,000+ Customers</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}