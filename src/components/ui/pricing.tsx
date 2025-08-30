import React from 'react';
import { motion } from 'framer-motion';
import { Check, Star, Crown, Zap } from 'lucide-react';

interface PricingCardProps {
  name: string;
  price: string;
  description: string;
  features: string[];
  popular?: boolean;
  icon: React.ReactNode;
  buttonText: string;
  priceSubtext?: string;
}

const PricingCard = ({ 
  name, 
  price, 
  description, 
  features, 
  popular, 
  icon, 
  buttonText, 
  priceSubtext 
}: PricingCardProps) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className={`relative bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-8 ${
        popular ? 'border-2 border-blue-500 scale-105' : 'border border-gray-200'
      }`}
    >
      {popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-medium">
            Most Popular
          </span>
        </div>
      )}

      <div className="text-center">
        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 ${
          popular ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
        }`}>
          {icon}
        </div>
        
        <h3 className="text-2xl font-bold text-gray-900 mb-2">{name}</h3>
        <p className="text-gray-600 mb-6">{description}</p>
        
        <div className="mb-8">
          <span className="text-4xl font-bold text-gray-900">{price}</span>
          {priceSubtext && (
            <span className="text-gray-600 ml-2">{priceSubtext}</span>
          )}
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`w-full py-3 rounded-full font-semibold transition-all duration-200 ${
            popular
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg'
              : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
          }`}
        >
          {buttonText}
        </motion.button>
      </div>

      <div className="mt-8">
        <h4 className="font-semibold text-gray-900 mb-4">What's included:</h4>
        <ul className="space-y-3">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center">
              <Check size={16} className="text-green-500 mr-3 flex-shrink-0" />
              <span className="text-gray-700">{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
};

export const Pricing = () => {
  const plans = [
    {
      name: "Starter",
      price: "₹2,299",
      priceSubtext: "/session",
      description: "Perfect for those new to mentorship",
      icon: <Star size={24} />,
      buttonText: "Get Started",
      features: [
        "1-hour mentorship session",
        "Video & audio calls",
        "Session recording",
        "Basic scheduling",
        "Email support"
      ]
    },
    {
      name: "Professional",
      price: "₹7,999",
      priceSubtext: "/month",
      description: "Ideal for ongoing career development",
      icon: <Crown size={24} />,
      buttonText: "Start Free Trial",
      popular: true,
      features: [
        "4 mentorship sessions/month",
        "Priority mentor matching",
        "Unlimited messaging",
        "Progress tracking",
        "Resource library access",
        "Session recordings",
        "24/7 support"
      ]
    },
    {
      name: "Enterprise",
      price: "₹15,999",
      priceSubtext: "/month",
      description: "For teams and organizations",
      icon: <Zap size={24} />,
      buttonText: "Contact Sales",
      features: [
        "Unlimited sessions",
        "Team management",
        "Custom mentor matching",
        "Analytics dashboard",
        "API access",
        "Dedicated account manager",
        "Custom integrations",
        "Priority support"
      ]
    }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-5xl font-bold text-gray-900 mb-4">
            Simple, Transparent
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> Pricing</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Choose the perfect plan for your mentorship journey. All plans include our core features.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <PricingCard {...plan} />
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-12"
        >
          <p className="text-gray-600 mb-4">
            All plans include a 14-day free trial. No credit card required.
          </p>
          <p className="text-sm text-gray-500">
            Questions about our pricing? <a href="#contact" className="text-blue-600 hover:underline">Contact our sales team</a>
          </p>
        </motion.div>
      </div>
    </section>
  );
};