
import {
  HandHeart,
  Users,
  Recycle,
  ArrowRight,
  ShieldCheck,
  ClipboardCheck,
  Truck,
  Store,
  HeartHandshake,
  Leaf
} from 'lucide-react';

import { Link } from 'react-router-dom';


const steps = [
  {
    number: '01',
    label: 'THE DONATION STAGE',
    title: 'Food donors list surplus',
    text: 'Restaurants, farms, markets and other food businesses list safe, edible surplus food, including its quantity, location and collection deadline.',
    image: '/images/01-donors-list-surplus.jpg',
    icon: <Store size={28} />
  },
  {
    number: '02',
    label: 'THE CONNECTION STAGE',
    title: 'Recipients find available food',
    text: 'Verified recipient organisations browse available donations, identify what their communities need and request suitable food.',
    image: '/images/02-recipients-find-food.jpg',
    icon: <Users size={28} />
  },
  {
    number: '03',
    label: 'THE REDISTRIBUTION STAGE',
    title: 'Food is collected and shared',
    text: 'Donors, recipients and volunteers coordinate collection and handover so that food reaches its intended destination.',
    image: '/images/03-food-is-shared.jpg',
    icon: <Truck size={28} />
  }
];


const responsibilities = [
  {
    icon: <Store size={24} />,
    title: 'Food donors',
    text: 'Provide accurate food descriptions, quantities, storage information and collection deadlines.'
  },
  {
    icon: <HeartHandshake size={24} />,
    title: 'Recipient organisations',
    text: 'Provide accurate organisation information, request suitable donations and coordinate collection.'
  },
  {
    icon: <Truck size={24} />,
    title: 'Volunteers',
    text: 'Support collection and delivery coordination where assistance is needed.'
  }
];

const safetyPrinciples = [
  {
    icon: <ShieldCheck size={24} />,
    title: 'Responsible food handling',
    text: 'Food should be safe, suitable for consumption and handled under appropriate storage conditions.'
  },
  {
    icon: <ClipboardCheck size={24} />,
    title: 'Accountability and verification',
    text: 'Recipient organisations should be verified, and donation requests and handovers should be properly recorded.'
  },
  {
    icon: <Leaf size={24} />,
    title: 'Timely redistribution',
    text: 'Collection deadlines and food storage requirements help participants coordinate responsible redistribution.'
  }
];

export default function HowItWorks() {
  return (
    <main className="how-page">

      {/* HERO */}

      <section className="how-hero">

        <div className="how-hero-copy">

          <span className="section-kicker">
            SIMPLE. CONNECTED. MEANINGFUL.
          </span>

          <h1>
            From surplus food to <em>community support.</em>
          </h1>

          <p>
            FoodLink brings food donors, recipient organisations
            and volunteers together through a coordinated
            food redistribution process.
          </p>

          <Link to="/register" className="button button-orange">
            Join FoodLink
            <ArrowRight size={18} />
          </Link>

        </div>

        <div className="how-hero-image">

          <img
            src="/images/foodlink-community.jpg"
            alt="FoodLink community food distribution"
          />

          <div className="how-image-caption">
            <HandHeart size={21} />
            <span>
              <strong>Food with a purpose</strong>
              <small>Connecting surplus with need</small>
            </span>
          </div>

        </div>

      </section>


      {/* THE THREE STAGES */}

      <section className="how-process-section">

        <div className="section-heading">

          <span className="section-kicker">
            THE FOODLINK PROCESS
          </span>

          <h2>
            Three steps towards a better food system.
          </h2>

          <p>
            Our process is designed to make surplus food easier
            to discover, request and redistribute responsibly.
          </p>

        </div>

        <div className="how-process-grid">

          {steps.map((step) => (

            <article className="how-process-card" key={step.number}>

              <div className="how-process-image">

                <img
                  src={step.image}
                  alt={step.alt}
                  loading="lazy"
                />

                <span className="how-process-label">
                  {step.imageLabel}
                </span>

                <span className="how-process-number">
                  {step.number}
                </span>

              </div>

              <div className="how-process-content">

                <span className="how-process-icon">
                  {step.icon}
                </span>

                <h3>{step.title}</h3>

                <p>{step.text}</p>

              </div>

            </article>

          ))}

        </div>

      </section>


      {/* PARTICIPANT RESPONSIBILITIES */}

      <section className="how-roles-section">

        <div className="how-roles-intro">

          <span className="section-kicker">
            WORKING TOGETHER
          </span>

          <h2>
            Everyone plays a part.
          </h2>

          <p>
            Successful food redistribution depends on participants
            working together and fulfilling their responsibilities.
          </p>

        </div>

        <div className="how-roles-grid">

          {responsibilities.map((item) => (

            <article className="how-role-card" key={item.title}>

              <span className="how-role-icon">
                {item.icon}
              </span>

              <h3>{item.title}</h3>

              <p>{item.text}</p>

            </article>

          ))}

        </div>

      </section>


      {/* SAFETY AND TRUST */}

      <section className="how-safety-section">

        <div className="how-safety-heading">

          <span className="section-kicker">
            SAFETY. TRUST. ACCOUNTABILITY.
          </span>

          <h2>
            Food rescue must be responsible.
          </h2>

          <p>
            Redistributing food is not just about moving surplus
            products. It is also about protecting recipients and
            ensuring that donations are handled responsibly.
          </p>

        </div>

        <div className="how-safety-grid">

          {safetyPrinciples.map((item) => (

            <article className="how-safety-card" key={item.title}>

              <span className="how-safety-icon">
                {item.icon}
              </span>

              <h3>{item.title}</h3>

              <p>{item.text}</p>

            </article>

          ))}

        </div>

      </section>


      {/* FINAL CTA */}

      <section className="how-final-cta">

        <div>

          <span className="section-kicker">
            BE PART OF THE SOLUTION
          </span>

          <h2>
            Help turn surplus food into something meaningful.
          </h2>

          <p>
            Whether you have food to donate, represent an organisation
            or want to volunteer, you can help make redistribution happen.
          </p>

        </div>

        <Link to="/register" className="button button-orange">
          Get started
          <ArrowRight size={18} />
        </Link>

      </section>

    </main>
  );
}
