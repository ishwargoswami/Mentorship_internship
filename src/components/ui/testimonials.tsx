import React from 'react';
import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';

interface TestimonialProps {
  quote: string;
  name: string;
  role: string;
  company: string;
  image: string;
  rating: number;
}

const TestimonialCard = ({ quote, name, role, company, image, rating }: TestimonialProps) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
    >
      <div className="flex items-center mb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={16}
            className={i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}
          />
        ))}
      </div>
      
      <Quote className="text-blue-200 mb-4" size={32} />
      
      <p className="text-gray-700 mb-6 leading-relaxed text-lg italic">
        "{quote}"
      </p>
      
      <div className="flex items-center">
        <img
          src={image}
          alt={name}
          className="w-12 h-12 rounded-full object-cover mr-4"
        />
        <div>
          <h4 className="font-semibold text-gray-900">{name}</h4>
          <p className="text-gray-600 text-sm">{role} at {company}</p>
        </div>
      </div>
    </motion.div>
  );
};

export const Testimonials = () => {
  const testimonials = [
    {
      quote: "My mentor helped me transition from a junior developer to a senior position in just 8 months. The guidance was invaluable!",
      name: "Sarah Chen",
      role: "Senior Developer",
      company: "Tech Corp",
      image: "https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=150",
      rating: 5
    },
    {
      quote: "As an entrepreneur, having a mentor who understood the startup world made all the difference. My business grew 300% in one year.",
      name: "Michael Rodriguez",
      role: "Founder & CEO",
      company: "StartupCo",
      image: "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150",
      rating: 5
    },
    {
      quote: "The mentorship program helped me break into UX design. My mentor's feedback on my portfolio was game-changing.",
      name: "Emily Johnson",
      role: "UX Designer",
      company: "Design Studio",
      image: "https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=150",
      rating: 5
    },
    {
      quote: "I gained clarity on my career path and developed leadership skills I never knew I had. This platform is incredible!",
      name: "David Kim",
      role: "Product Manager",
      company: "Innovation Labs",
      image: "https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=150",
      rating: 5
    },
    {
      quote: "My mentor's industry insights helped me negotiate a 40% salary increase. The ROI on mentorship is unmatched.",
      name: "Lisa Thompson",
      role: "Marketing Director",
      company: "Brand Agency",
      image: "https://images.pexels.com/photos/3783725/pexels-photo-3783725.jpeg?auto=compress&cs=tinysrgb&w=150",
      rating: 5
    },
    {
      quote: "From career pivoting to skill development, my mentor supported every step of my journey. Couldn't be happier!",
      name: "Alex Rivera",
      role: "Data Scientist",
      company: "Analytics Co",
      image: "https://images.pexels.com/photos/3760263/pexels-photo-3760263.jpeg?auto=compress&cs=tinysrgb&w=150",
      rating: 5
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-5xl font-bold text-gray-900 mb-4">
            Success Stories from Our
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> Community</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            See how mentorship has transformed careers and lives across different industries.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <TestimonialCard {...testimonial} />
            </motion.div>
          ))}
        </div>

        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
        >
          {[
            { stat: "95%", label: "Success Rate" },
            { stat: "4.9/5", label: "Average Rating" },
            { stat: "50,000+", label: "Sessions Completed" },
            { stat: "10,000+", label: "Happy Mentees" }
          ].map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="text-3xl font-bold text-blue-600">{item.stat}</div>
              <div className="text-gray-600">{item.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};