import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { sendContactMessage } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function Contact() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    subject: "",
    message: ""
  });
  const { toast } = useToast();

  const contactMutation = useMutation({
    mutationFn: sendContactMessage,
    onSuccess: () => {
      toast({
        title: "Message Sent!",
        description: "We've received your message and will get back to you soon.",
      });
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        subject: "",
        message: ""
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Send Message",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.subject || !formData.message) {
      toast({
        title: "All Fields Required",
        description: "Please fill in all fields to send your message.",
        variant: "destructive",
      });
      return;
    }
    contactMutation.mutate(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const contactInfo = [
    {
      icon: "fas fa-phone",
      title: "Phone",
      content: "0918 827 6952",
      testId: "contact-phone"
    },
    {
      icon: "fas fa-envelope",
      title: "Email", 
      content: "citrinee1711@gmail.com",
      testId: "contact-email"
    },
    {
      icon: "fas fa-map-marker-alt",
      title: "Location",
      content: "Cebu City, Central Visayas, Philippines",
      testId: "contact-location"
    },
    {
      icon: "fas fa-clock",
      title: "Business Hours",
      content: "Mon - Sat: 9:00 AM - 8:00 PM\nSunday: 10:00 AM - 6:00 PM",
      testId: "contact-hours"
    }
  ];

  return (
    <section id="contact" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <h2 className="text-4xl md:text-6xl font-black mb-8" data-testid="contact-heading">
              Get In <span className="gradient-text">Touch</span>
            </h2>
            
            <div className="space-y-8">
              {contactInfo.map((info, index) => (
                <div key={index} className="flex items-start space-x-6" data-testid={info.testId}>
                  <div className="flex-shrink-0 w-12 h-12 gradient-bg rounded-full flex items-center justify-center">
                    <i className={`${info.icon} text-foreground text-lg`}></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">{info.title}</h3>
                    <p className="text-muted-foreground whitespace-pre-line">{info.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-card rounded-3xl p-8 shadow-2xl">
            <h3 className="text-2xl font-bold mb-6" data-testid="contact-form-heading">Send us a message</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6" data-testid="contact-form">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <input 
                  type="text" 
                  name="firstName"
                  placeholder="First Name" 
                  value={formData.firstName}
                  onChange={handleChange}
                  disabled={contactMutation.isPending}
                  className="w-full px-4 py-4 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-300"
                  data-testid="input-first-name"
                />
                <input 
                  type="text" 
                  name="lastName"
                  placeholder="Last Name" 
                  value={formData.lastName}
                  onChange={handleChange}
                  disabled={contactMutation.isPending}
                  className="w-full px-4 py-4 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-300"
                  data-testid="input-last-name"
                />
              </div>
              <input 
                type="email" 
                name="email"
                placeholder="Email Address" 
                value={formData.email}
                onChange={handleChange}
                disabled={contactMutation.isPending}
                className="w-full px-4 py-4 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-300"
                data-testid="input-email"
              />
              <input 
                type="text" 
                name="subject"
                placeholder="Subject" 
                value={formData.subject}
                onChange={handleChange}
                disabled={contactMutation.isPending}
                className="w-full px-4 py-4 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-300"
                data-testid="input-subject"
              />
              <textarea 
                rows={6}
                name="message"
                placeholder="Your Message" 
                value={formData.message}
                onChange={handleChange}
                disabled={contactMutation.isPending}
                className="w-full px-4 py-4 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-300 resize-none"
                data-testid="textarea-message"
              ></textarea>
              <button 
                type="submit" 
                disabled={contactMutation.isPending}
                className="w-full gradient-bg text-foreground py-4 rounded-xl font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="button-send-message"
              >
                {contactMutation.isPending ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
