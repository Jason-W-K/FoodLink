
import {
  ArrowRight,
  HandHeart,
  ShieldCheck,
  Recycle,
  Users,
  Store,
  HeartHandshake,
  Leaf,
  Utensils,
  Target,
  Globe,
  Sprout
} from 'lucide-react';

import { Link } from 'react-router-dom';

const solutionSteps = [
  {
    number: '01',
    icon: <Store size={25} />,
    title: 'Donors share surplus food',
    description:
      'Restaurants, farms, markets and businesses list safe, edible food they no longer need.'
  },
  {
    number: '02',
    icon: <Users size={25} />,
    title: 'Recipients discover food',
    description:
      'Verified community organisations browse available donations and request what they need.'
  },
  {
    number: '03',
    icon: <HandHeart size={25} />,
    title: 'Food reaches communities',
    description:
      'Donors, recipients and volunteers coordinate collections so food reaches people who need it.'
  }
];

const sdgGoals = [
  {
    number: '02',
    title: 'Zero Hunger',
    description:
      'Improving access to food by connecting surplus food with communities experiencing food insecurity.',
    icon: <Utensils size={25} />,
    className: 'sdg-hunger'
  },
  {
    number: '12',
    title: 'Responsible Consumption and Production',
    description:
      'Encouraging responsible food management and reducing avoidable food waste through redistribution.',
    icon: <Recycle size={25} />,
    className: 'sdg-consumption'
  },
  {
    number: '17',
    title: 'Partnerships for the Goals',
    description:
      'Bringing businesses, organisations and volunteers together to create lasting community impact.',
    icon: <Globe size={25} />,
    className: 'sdg-partnerships'
  }
];

export default function Home() {
  return (
    <main className="home-page">

      {/* HERO SECTION */}

      <section className="hero">

        <div className="hero-copy">

          <span className="eyebrow">
            <span className="eyebrow-dot" />
            A smarter way to rescue surplus food
          </span>

          <h1>
            Good food should feed people, <em>not go to waste.</em>
          </h1>

          <p>
            Every day, edible food goes unused while communities
            struggle with food insecurity. FoodLink connects food
            donors with organisations that need support, making
            food redistribution simpler and more effective.
          </p>

          <div className="hero-actions">

            <Link to="/register" className="button button-orange">
              Become a food donor
              <ArrowRight size={18} />
            </Link>

            <Link to="/how-it-works" className="button button-outline">
              Explore our solution
            </Link>

          </div>

          <div className="trust-note">
            <ShieldCheck size={18} />
            Promoting responsible food redistribution and community support
          </div>

        </div>

        <div className="hero-photo-wrap">

          <img
            src="/images/foodlink-hero-reference-crop.jpg"
            alt="Fresh vegetables and nutritious food ready to be shared"
            className="hero-photo"
          />

          <div className="photo-caption">

            <span className="caption-icon">
              <HandHeart size={21} />
            </span>

            <span>
              <strong>Good food. Greater purpose.</strong>
              <small>Rescue food. Nourish communities.</small>
            </span>

          </div>

        </div>

      </section>


      {/* THE PROBLEM */}

      <section className="problem-section">

        <div className="section-heading">

          <span className="section-kicker">
            THE PROBLEM WE WANT TO SOLVE
          </span>

          <h2>
            Food is wasted while people go hungry.
          </h2>

          <p>
            Surplus edible food and food insecurity exist side by side.
            The challenge is making sure available food reaches the
            communities that need it.
          </p>

        </div>

        <div className="problem-grid">

          <article className="problem-card">

            <div className="problem-image">
              <img
                src="/images/foodlink-waste.jpg"
                alt="Surplus fresh produce that could be rescued instead of wasted"
                loading="lazy"
              />
            </div>

            <div className="problem-content">

              <span className="problem-icon waste-icon">
                <Leaf size={23} />
              </span>

              <span className="section-kicker">
                THE WASTAGE CHALLENGE
              </span>

              <h3>Good food goes unused.</h3>

              <p>
                Farms, markets, restaurants and other food businesses
                may have edible surplus food with no efficient way
                to redistribute it.
              </p>

            </div>

          </article>


          <article className="problem-card">

            <div className="problem-image">
              <img
                src="/images/foodlink-community.jpg"
                alt="Community food support and volunteers helping people"
                loading="lazy"
              />
            </div>

            <div className="problem-content">

              <span className="problem-icon hunger-icon">
                <HeartHandshake size={23} />
              </span>

              <span className="section-kicker">
                THE FOOD INSECURITY CHALLENGE
              </span>

              <h3>Communities need food support.</h3>

              <p>
                Vulnerable households and community organisations
                need reliable access to food, yet potential sources
                of surplus food can remain disconnected from them.
              </p>

            </div>

          </article>

        </div>

      </section>


      {/* OUR SOLUTION */}

      <section className="solution-section">

        <div className="solution-intro">

          <span className="section-kicker">
            INTRODUCING FOODLINK
          </span>

          <h2>
            Turning surplus food into an opportunity to nourish communities.
          </h2>

          <p>
            FoodLink provides a digital platform where food donors,
            recipient organisations and volunteers can connect,
            coordinate collections and make better use of available food.
          </p>

          <Link to="/about" className="text-link">
            Learn more about FoodLink
            <ArrowRight size={17} />
          </Link>

        </div>

        <div className="solution-steps">

          {solutionSteps.map((step) => (

            <article className="solution-step" key={step.number}>

              <span className="solution-number">
                {step.number}
              </span>

              <span className="solution-icon">
                {step.icon}
              </span>

              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>

            </article>

          ))}

        </div>

      </section>


      {/* HOW PEOPLE CAN PARTICIPATE */}

      <section className="participate-section">

        <div className="section-heading">

          <span className="section-kicker">
            EVERYONE HAS A ROLE TO PLAY
          </span>

          <h2>
            Be part of the solution.
          </h2>

          <p>
            Whether you have surplus food, need food support or
            want to help coordinate collections, there's a place
            for you in the FoodLink community.
          </p>

        </div>

        <div className="participate-grid">

          <article className="participate-card">

            <span className="participate-icon">
              <Store size={27} />
            </span>

            <h3>Food donors</h3>

            <p>
              List safe, edible surplus food and make it available
              to verified recipient organisations.
            </p>

            <Link to="/register" className="text-link">
              Join as a donor <ArrowRight size={16} />
            </Link>

          </article>


          <article className="participate-card">

            <span className="participate-icon">
              <Users size={27} />
            </span>

            <h3>Food recipients</h3>

            <p>
              Connect your organisation with available food
              donations and coordinate collection.
            </p>

            <Link to="/register" className="text-link">
              Join as a recipient <ArrowRight size={16} />
            </Link>

          </article>


          <article className="participate-card">

            <span className="participate-icon">
              <HandHeart size={27} />
            </span>

            <h3>Volunteers</h3>

            <p>
              Support food collection and redistribution efforts
              by helping connect donations with communities.
            </p>

            <Link to="/register" className="text-link">
              Join as a volunteer <ArrowRight size={16} />
            </Link>

          </article>

        </div>

      </section>


      {/* SDG ALIGNMENT */}

      <section className="sdg-section">

        <div className="section-heading">

          <span className="section-kicker">
            OUR GLOBAL COMMITMENT
          </span>

          <h2>
            Technology with a purpose.
          </h2>

          <p>
            FoodLink contributes to the United Nations Sustainable
            Development Goals by addressing food insecurity,
            reducing food waste and encouraging collaboration.
          </p>

        </div>

        <div className="sdg-grid">

          {sdgGoals.map((goal) => (

            <article
              className={`sdg-card ${goal.className}`}
              key={goal.number}
            >

              <div className="sdg-top">
                <span className="sdg-number">
                  SDG {goal.number}
                </span>

                <span className="sdg-icon">
                  {goal.icon}
                </span>
              </div>

              <h3>{goal.title}</h3>

              <p>{goal.description}</p>

            </article>

          ))}

        </div>

      </section>


      {/* OUR IMPACT COMMITMENT */}

      <section className="impact-commitment">

        <div className="impact-visual">
          <span className="impact-leaf">
            <Sprout size={42} />
          </span>

          <span className="impact-decoration">
            <Target size={24} />
          </span>
        </div>

        <div className="impact-copy">

          <span className="section-kicker">
            ACCOUNTABILITY MATTERS
          </span>

          <h2>
            Every rescued kilogram should tell a real story.
          </h2>

          <p>
            FoodLink aims to measure its impact through actual
            completed donations, successful collections and
            verified recipient organisations. Our progress
            should be demonstrated through real results,
            not invented statistics.
          </p>

          <Link to="/impact" className="text-link">
            Explore our impact goals
            <ArrowRight size={17} />
          </Link>

        </div>

      </section>


      {/* FINAL CALL TO ACTION */}

      <section className="bottom-cta">

        <div>

          <span className="section-kicker">
            LET'S MAKE FOOD COUNT
          </span>

          <h2>
            Have surplus food? Know a community that needs support?
          </h2>

          <p>
            Join a growing network working towards a future
            where good food is valued, shared and put to use.
          </p>

        </div>

        <Link to="/register" className="button button-orange">
          Join FoodLink
          <ArrowRight size={18} />
        </Link>

      </section>


      {/* FOOTER */}

      <footer className="footer">

        <Link to="/" className="brand brand-light">

          <span className="brand-mark">
            <HandHeart size={22} />
          </span>

          <span>
            Food<span>Link</span>
          </span>

        </Link>

        <span>
          Connecting Surplus. Nourishing Communities.
        </span>

        <div className="footer-links">
          <Link to="/about">About</Link>
          <Link to="/how-it-works">How it works</Link>
          <Link to="/impact">Our impact</Link>
        </div>

        <span>
          © {new Date().getFullYear()} FoodLink
        </span>

      </footer>

    </main>
  );
}
