import { EditableText } from '../editor/Content';
import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useDocumentTitle } from '../hooks/useScrollReveal';
import { Target, Lightbulb, Users, FlaskConical, Binary, Wrench, Sigma, Handshake, Brain, Heart, Medal, ArrowRight, Sparkles } from 'lucide-react';
import HyperFramesLogo from '../components/HyperFramesLogo';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const About = () => {
  useDocumentTitle('About Us', 'Learn about the student-driven STEM Club at Greets Public School, Kochi, our mission, vision, and core laboratory disciplines.');
  const containerRef = useRef(null);
  const headerRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Header entrance
      gsap.from(headerRef.current, {
        y: 35,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out'
      });

      // Grid cards stagger reveal
      const sections = containerRef.current.querySelectorAll('.about-stagger-card');
      gsap.from(sections, {
        y: 40,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerRef.current.querySelector('.about-cards-grid'),
          start: 'top 80%'
        }
      });

      // Disciplines stagger
      const disciplines = containerRef.current.querySelectorAll('.discipline-card');
      gsap.from(disciplines, {
        scale: 0.94,
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'back.out(1.4)',
        scrollTrigger: {
          trigger: containerRef.current.querySelector('.disciplines-grid'),
          start: 'top 85%'
        }
      });

      // Values stagger
      const values = containerRef.current.querySelectorAll('.value-card');
      gsap.from(values, {
        y: 30,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerRef.current.querySelector('.values-grid'),
          start: 'top 85%'
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        padding: 'calc(var(--nav-height) + 2rem) 20px 80px',
        color: '#ffffff',
        maxWidth: '1400px',
        margin: '0 auto',
        backgroundColor: '#2596be',
        minHeight: '100dvh'
      }}
    >
      <header ref={headerRef} className="page-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
        <HyperFramesLogo className="mb-6" />
        <br />
        <span className="section-label" style={{ color: '#ffffff' }}><EditableText slot="pages/About:text-1">{"Club Identity"}</EditableText></span>
        <h1 className="section-title" style={{ fontSize: 'clamp(2.5rem, 5vw, 3.5rem)', color: '#ffffff', marginBottom: '16px' }}><EditableText slot="pages/About:text-2">{"About Our Club"}</EditableText></h1>
        <p className="section-subtitle" style={{ maxWidth: '650px', margin: '0 auto', color: '#ffffff' }}><EditableText slot="pages/About:text-3">{"Discover the mission, laboratory workspace, and student community driving science and technology at Greets Public School."}</EditableText></p>
      </header>

      <div
        className="about-cards-grid mobile-carousel"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px', marginBottom: '32px' }}
      >
        <section className="about-stagger-card gsap-card card" style={{ backgroundColor: '#ffffff', color: '#000000', padding: '30px', borderRadius: '24px', border: '2px solid #000000' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', color: '#000000', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', fontSize: '1.5rem', fontWeight: 800 }}>
            <Users size={24} strokeWidth={2} color="#000000" /><EditableText slot="pages/About:text-4">{" Who We Are"}</EditableText></h2>
          <p style={{ color: '#1e293b', lineHeight: '1.7', fontSize: '0.9375rem' }}><EditableText slot="pages/About:text-5">{"The STEM Club at Greets Public School (GPS), Kochi is an active, student-driven innovation community. "}</EditableText><strong><EditableText slot="pages/About:text-6">{"STEM stands for Science, Technology, Engineering, and Maths"}</EditableText></strong><EditableText slot="pages/About:text-7">{". We provide a collaborative lab environment for curious minds to explore these frontiers through hardware assembly, software development, and real-world experiments."}</EditableText></p>
        </section>

        <section className="about-stagger-card gsap-card card" style={{ backgroundColor: '#ffffff', color: '#000000', padding: '30px', borderRadius: '24px', border: '2px solid #000000' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', color: '#000000', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', fontSize: '1.5rem', fontWeight: 800 }}>
            <Target size={24} strokeWidth={2} color="#000000" /><EditableText slot="pages/About:text-8">{" Our Mission"}</EditableText></h2>
          <ul style={{ color: '#1e293b', lineHeight: '1.7', listStyleType: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9375rem' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><div style={{ width: '6px', height: '6px', backgroundColor: '#000000', borderRadius: '50%' }}></div><EditableText slot="pages/About:text-9">{"Explore cutting-edge concepts"}</EditableText></li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><div style={{ width: '6px', height: '6px', backgroundColor: '#000000', borderRadius: '50%' }}></div><EditableText slot="pages/About:text-10">{"Experiment with hands-on hardware"}</EditableText></li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><div style={{ width: '6px', height: '6px', backgroundColor: '#000000', borderRadius: '50%' }}></div><EditableText slot="pages/About:text-11">{"Build innovative prototypes"}</EditableText></li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><div style={{ width: '6px', height: '6px', backgroundColor: '#000000', borderRadius: '50%' }}></div><EditableText slot="pages/About:text-12">{"Collaborate across grade levels"}</EditableText></li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><div style={{ width: '6px', height: '6px', backgroundColor: '#000000', borderRadius: '50%' }}></div><EditableText slot="pages/About:text-13">{"Solve real community challenges"}</EditableText></li>
          </ul>
        </section>

        <section className="about-stagger-card gsap-card card" style={{ backgroundColor: '#ffffff', color: '#000000', padding: '30px', borderRadius: '24px', border: '2px solid #000000' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', color: '#000000', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', fontSize: '1.5rem', fontWeight: 800 }}>
            <Lightbulb size={24} strokeWidth={2} color="#000000" /><EditableText slot="pages/About:text-14">{" Our Vision"}</EditableText></h2>
          <p style={{ color: '#1e293b', lineHeight: '1.7', fontSize: '0.9375rem', marginBottom: '14px' }}><EditableText slot="pages/About:text-15">{"To foster a culture of inquiry and hands-on discovery, equipping every student to transform conceptual science into real-world technological solutions."}</EditableText></p>
          <p style={{ color: '#1e293b', lineHeight: '1.7', fontSize: '0.9375rem' }}><EditableText slot="pages/About:text-16">{"We aspire to nurture the next generation of engineers, scientific researchers, and ethical innovators ready to solve complex challenges for society."}</EditableText></p>
        </section>
      </div>

      {/* Teacher Selection Card */}
      <section className="about-stagger-card gsap-card card" style={{ backgroundColor: '#ffffff', color: '#000000', padding: '32px', borderRadius: '26px', border: '2px solid #000000', marginBottom: '60px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', color: '#000000', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', fontSize: '1.6rem', fontWeight: 900 }}>
          <Medal size={26} strokeWidth={2} color="#000000" /><EditableText slot="pages/About:text-17">{" Teacher-Nominated Cohorts"}</EditableText></h2>
        <p style={{ color: '#1e293b', lineHeight: '1.7', fontSize: '0.95rem', marginBottom: '1.5rem' }}><EditableText slot="pages/About:text-18">{"To maintain high standards of lab safety, focused mentorship, and quality engineering, membership in the STEM Club is not open to random sign-ups. Candidates are handpicked and recommended by Greets Public School science and computing faculty, specifically selecting students who exhibit genuine curiosity, consistent initiative, and an eagerness to build."}</EditableText></p>
        <Link to="/join" className="btn btn-primary" style={{ padding: '0.85rem 1.85rem', fontSize: '0.875rem' }}><EditableText slot="pages/About:text-19">{"View Selection Criteria "}</EditableText><ArrowRight size={16} />
        </Link>
      </section>

      {/* STEM Core Disciplines */}
      <section style={{ marginBottom: '60px' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <span className="section-label" style={{ color: '#ffffff' }}><EditableText slot="pages/About:text-20">{"What STEM Means"}</EditableText></span>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', marginBottom: '8px', color: '#ffffff', fontWeight: 800 }}><EditableText slot="pages/About:text-21">{"Core Disciplines"}</EditableText></h2>
          <p style={{ color: 'rgba(255, 255, 255, 0.95)', fontSize: '1.05rem', fontWeight: 600 }}><EditableText slot="pages/About:text-22">{"STEM stands for Science, Technology, Engineering, and Maths"}</EditableText></p>
        </div>
        <div className="disciplines-grid mobile-carousel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          <div className="discipline-card gsap-card card" style={{ backgroundColor: '#ffffff', color: '#000000', padding: '26px', borderRadius: '22px', border: '2px solid #000000', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
            <FlaskConical size={32} strokeWidth={2} color="#000000" />
            <h3 style={{ fontFamily: 'var(--font-heading)', color: '#000000', fontWeight: 800 }}><EditableText slot="pages/About:text-23">{"Science"}</EditableText></h3>
            <p style={{ color: '#334155', fontSize: '0.875rem' }}><EditableText slot="pages/About:text-24">{"Empirical experimentation, physics modeling, chemistry setups."}</EditableText></p>
          </div>
          <div className="discipline-card gsap-card card" style={{ backgroundColor: '#ffffff', color: '#000000', padding: '26px', borderRadius: '22px', border: '2px solid #000000', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
            <Binary size={32} strokeWidth={2} color="#000000" />
            <h3 style={{ fontFamily: 'var(--font-heading)', color: '#000000', fontWeight: 800 }}><EditableText slot="pages/About:text-25">{"Technology"}</EditableText></h3>
            <p style={{ color: '#334155', fontSize: '0.875rem' }}><EditableText slot="pages/About:text-26">{"Software programming, cloud databases, web interfaces."}</EditableText></p>
          </div>
          <div className="discipline-card gsap-card card" style={{ backgroundColor: '#ffffff', color: '#000000', padding: '26px', borderRadius: '22px', border: '2px solid #000000', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
            <Wrench size={32} strokeWidth={2} color="#000000" />
            <h3 style={{ fontFamily: 'var(--font-heading)', color: '#000000', fontWeight: 800 }}><EditableText slot="pages/About:text-27">{"Engineering"}</EditableText></h3>
            <p style={{ color: '#334155', fontSize: '0.875rem' }}><EditableText slot="pages/About:text-28">{"Robotics chassis, mechanical gears, sensor circuitry."}</EditableText></p>
          </div>
          <div className="discipline-card gsap-card card" style={{ backgroundColor: '#ffffff', color: '#000000', padding: '26px', borderRadius: '22px', border: '2px solid #000000', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
            <Sigma size={32} strokeWidth={2} color="#000000" />
            <h3 style={{ fontFamily: 'var(--font-heading)', color: '#000000', fontWeight: 800 }}><EditableText slot="pages/About:text-29">{"Maths"}</EditableText></h3>
            <p style={{ color: '#334155', fontSize: '0.875rem' }}><EditableText slot="pages/About:text-30">{"Algorithm design, sensor calibration curves, PID loop logic."}</EditableText></p>
          </div>
        </div>
      </section>

      {/* Club Values */}
      <section>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', textAlign: 'center', marginBottom: '30px', color: '#ffffff', fontWeight: 800 }}><EditableText slot="pages/About:text-31">{"Club Values"}</EditableText></h2>
        <div className="values-grid mobile-carousel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px' }}>
          {[
            { label: 'Curiosity', icon: Brain },
            { label: 'Collaboration', icon: Handshake },
            { label: 'Innovation', icon: Lightbulb },
            { label: 'Persistence', icon: Medal },
            { label: 'Integrity', icon: Heart }
          ].map((val, idx) => {
            const Icon = val.icon;
            return (
              <div key={idx} className="value-card gsap-card card" style={{ backgroundColor: '#ffffff', color: '#000000', padding: '24px', borderRadius: '20px', border: '2px solid #000000', textAlign: 'center' }}>
                <Icon size={26} strokeWidth={2} color="#000000" style={{ marginBottom: '12px', display: 'inline-block' }} />
                <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', color: '#000000', fontWeight: 800 }}><EditableText slot={`about:value-${idx}`}>{val.label}</EditableText></h4>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default About;
