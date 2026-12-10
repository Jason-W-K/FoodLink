
import {
  HeartHandshake,
  Recycle,
  Users,
  ShieldCheck,
  ArrowRight,
  Store,
  Building2,
  Sprout,
  Globe2,
  HandHeart,
  Leaf
} from 'lucide-react';

import { Link } from 'react-router-dom';

const aboutValues = [
  {
    number: '01',
    label: 'OUR PURPOSE',
    title: 'Our Mission',
    description:
      'To make food redistribution easier by connecting donors, recipients and volunteers through one platform.',
    theme: 'about-mission',
    illustration: (
      <div className="about-illustration about-mission-art">
        <div className="about-art-orbit orbit-one"></div>
        <div className="about-art-orbit orbit-two"></div>

        <div className="about-art-node mission-node-top">
          <Store size={25} />
        </div>

        <div className="about-art-node mission-node-left">
          <Building2 size={25} />
        </div>

        <div className="about-art-node mission-node-right">
          <Users size={25} />
        </div>

        <div className="about-art-centre">
          <HeartHandshake size={43} />
        </div>

        <span className="about-art-dot dot-one"></span>
        <span className="about-art-dot dot-two"></span>
        <span className="about-art-dot dot-three"></span>
      </div>
    )
  },
  {
    number: '02',
    label: 'OUR FUTURE',
    title: 'Our Vision',
    description:
      'A future where good food is valued, surplus is responsibly redistributed and fewer communities experience food insecurity.',
    theme: 'about-vision',
    illustration: (
      <div className="about-illustration about-vision-art">
        <div className="vision-sun"></div>
        <div className="vision-globe">
          <Globe2 size={94} strokeWidth={1.2} />
        </div>
        <div className="vision-plant plant-left">
          <Sprout size={54} />
        </div>
        <div className="vision-plant plant-right">
          <Leaf size={42} />
        </div>
        <span className="vision-star star-one">✳</span>
        <span className="vision-star star-two">✦</span>
      </div>
    )
  },
  {
    number: '03',
    label: 'OUR PEOPLE',
    title: 'Our Community',
    description:
      'We bring together food donors, recipient organisations and volunteers to make food rescue possible.',
    theme: 'about-community',
    illustration: (
      <div className="about-illustration about-community-art">
        <div className="community-circle circle-one"></div>
        <div className="community-circle circle-two"></div>

        <div className="community-person person-one">
          <Users size={31} />
        </div>

        <div className="community-person person-two">
          <HandHeart size={34} />
        </div>

        <div className="community-person person-three">
          <Building2 size={29} />
        </div>

        <div className="community-heart">
          <HeartHandshake size={42} />
        </div>

        <span className="community-spark spark-one">✦</span>
        <span className="community-spark spark-two">✳</span>
      </div>
    )
  }
];

export default function About() {
  return (
    <main className="about-page">

      {/* ABOUT INTRODUCTION */}
      <section className="about-hero">

        <div className="about-hero-decoration about-leaf-left">
          <Leaf size={75} />
        </div>

        <div className="about-hero-content">
          <span className="section-kicker">
            GET TO KNOW FOODLINK
          </span>

          <h1>
            Connecting surplus.
            <span> Nourishing communities.</span>
          </h1>

          <p>
            FoodLink is a community-powered food redistribution
            platform designed to connect people with surplus food
            to organisations and communities that need it.
          </p>
        </div>

        <div className="about-hero-decoration about-leaf-right">
          <Sprout size={85} />
        </div>

      </section>


      {/* MISSION, VISION AND COMMUNITY */}
      <section className="about-values-section">

        <div className="about-values-heading">
          <span className="section-kicker">
            WHAT DEFINES US
          </span>

          <h2>
            Purpose, vision and
            <span> people.</span>
          </h2>

          <p>
            Three things guide everything we are building at FoodLink.
          </p>
        </div>

        <div className="about-values-grid">

          {aboutValues.map((value) => (
            <article
              className={`about-value-card ${value.theme}`}
              key={value.number}
            >

              <div className="about-value-visual">
                <span className="about-value-number">
                  {value.number}
                </span>

                {value.illustration}
              </div>

              <div className="about-value-content">

                <span className="about-value-label">
                  {value.label}
                </span>

                <h3>{value.title}</h3>

                <p>{value.description}</p>

              </div>

            </article>
          ))}

        </div>

      </section>


      {/* OUR COMMITMENT */}
      <section className="about-commitment-section">

        <div className="about-commitment-icon">
          <ShieldCheck size={43} />
        </div>

        <div className="about-commitment-content">

          <span className="section-kicker">
            OUR COMMITMENT
          </span>

          <h2>Built on trust and responsibility.</h2>

          <p>
            We believe food redistribution should be coordinated,
            transparent and centred on the people it serves.
          </p>

        </div>

        <Link to="/register" className="button button-orange">
          Become part of FoodLink
          <ArrowRight size={18} />
        </Link>

      </section>

    </main>
  );
}
