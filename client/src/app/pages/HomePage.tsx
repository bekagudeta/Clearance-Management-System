import { useNavigate } from 'react-router';
import { CheckCircle, Clock, FileText, Shield, Users, ArrowRight } from 'lucide-react';
import Button from '../components/Button';
import AccentButton from '../components/AccentButton';
import Card from '../components/Card';

export default function HomePage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Clock,
      title: 'Fast & Efficient',
      description: 'Complete your clearance process quickly with our streamlined digital workflow',
    },
    {
      icon: FileText,
      title: 'Digital Records',
      description: 'All clearance documents are stored digitally for easy access and verification',
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Your data is protected with enterprise-grade security measures',
    },
    {
      icon: Users,
      title: 'Multi-Role Support',
      description: 'Seamless experience for students, staff, and administrators',
    },
  ];

  const stats = [
    { number: '8', label: 'Clearance Offices' },
    { number: '1000+', label: 'Students Served' },
    { number: '99%', label: 'Satisfaction Rate' },
    { number: '24/7', label: 'System Access' },
  ];

  const steps = [
    {
      number: '1',
      title: 'Submit Request',
      description: 'Login and submit your clearance request with required information',
    },
    {
      number: '2',
      title: 'Office Reviews',
      description: 'Each office reviews and approves your clearance sequentially',
    },
    {
      number: '3',
      title: 'Track Progress',
      description: 'Monitor your clearance status in real-time through your dashboard',
    },
    {
      number: '4',
      title: 'Download Certificate',
      description: 'Receive and download your final clearance certificate',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <nav className="bg-[#14213D] shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#FCA311] rounded-lg flex items-center justify-center shadow-md">
                <span className="text-xl text-[#14213D] font-bold">JU</span>
              </div>
              <div>
                <h1 className="font-semibold text-white">Jimma University</h1>
                <p className="text-xs text-[#FCA311]">Clearance Management System</p>
              </div>
            </div>
            <AccentButton onClick={() => navigate('/login')}>
              Login
            </AccentButton>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden bg-gradient-to-br from-[#14213D] via-[#1a2d5a] to-[#14213D]">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 20% 50%, #FCA311 0%, transparent 50%), radial-gradient(circle at 80% 80%, #FCA311 0%, transparent 50%)'
          }}></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-[#FCA311] text-[#14213D] px-4 py-2 rounded-full text-sm font-bold mb-6 shadow-lg">
              <CheckCircle className="w-4 h-4" />
              Trusted by Thousands of Students
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
              Streamline Your Academic Clearance Process
            </h1>
            <p className="text-lg text-gray-300 mb-8">
              The modern, digital solution for managing student clearances at Jimma University.
              Fast, secure, and completely paperless.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <AccentButton onClick={() => navigate('/login')}>
                Get Started
                <ArrowRight className="w-5 h-5 ml-2 inline" />
              </AccentButton>
              <Button variant="secondary" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>
                Learn More
              </Button>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
                <div className="text-3xl md:text-4xl font-bold text-[#FCA311] mb-2">
                  {stat.number}
                </div>
                <div className="text-sm text-gray-300">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-[#14213D] mb-4">
              Why Choose Our System?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Experience a seamless clearance process with features designed for efficiency and transparency
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-2xl hover:-translate-y-1 transition-all border-t-4 border-[#FCA311]">
                <div className="w-16 h-16 bg-gradient-to-br from-[#14213D] to-[#1a2d5a] rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <feature.icon className="w-8 h-8 text-[#FCA311]" />
                </div>
                <h3 className="font-semibold text-[#14213D] mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-600">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-[#14213D] mb-4">
              How It Works
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Complete your clearance in four simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#FCA311] to-[#E59410] rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-[#14213D] shadow-lg transform hover:scale-110 transition-transform">
                    {step.number}
                  </div>
                  <h3 className="font-semibold text-[#14213D] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {step.description}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[calc(50%+2rem)] w-[calc(100%-4rem)] border-t-2 border-dashed border-[#FCA311] opacity-40"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="bg-gradient-to-r from-[#14213D] via-[#1a2d5a] to-[#14213D] text-white text-center shadow-2xl border-t-4 border-[#FCA311]">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold mb-4">
                Ready to Get Started?
              </h2>
              <p className="text-lg mb-8 text-gray-300">
                Join thousands of students who have successfully completed their clearance process
              </p>
              <AccentButton onClick={() => navigate('/login')}>
                Access Your Dashboard
                <ArrowRight className="w-5 h-5 ml-2 inline" />
              </AccentButton>
            </div>
          </Card>
        </div>
      </section>

      <footer className="bg-[#000000] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-[#FCA311] rounded-lg flex items-center justify-center">
                  <span className="text-lg text-[#14213D] font-bold">JU</span>
                </div>
                <div>
                  <h3 className="font-semibold">Jimma University</h3>
                  <p className="text-xs text-[#FCA311]">Clearance System</p>
                </div>
              </div>
              <p className="text-sm text-gray-400">
                Streamlining academic processes for a better student experience
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-[#FCA311]">Quick Links</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-[#FCA311] transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-[#FCA311] transition-colors">Contact Support</a></li>
                <li><a href="#" className="hover:text-[#FCA311] transition-colors">FAQs</a></li>
                <li><a href="#" className="hover:text-[#FCA311] transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-[#FCA311]">Contact</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Jimma, Ethiopia</li>
                <li>Phone: +251 47 111 2345</li>
                <li>Email: clearance@ju.edu.et</li>
                <li>Mon-Fri: 8:00 AM - 5:00 PM</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2026 Jimma University. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
