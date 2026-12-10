
import {
  ArrowRight,
  HandHeart,
  Users,
  Recycle,
  Leaf,
  Target,
  Globe,
  HeartHandshake,
  PackageCheck,
  Scale,
  ChartNoAxesCombined
} from 'lucide-react';

import { Link } from 'react-router-dom';

const impactAreas = [
  {
    number: '01',
    icon: <HandHeart size={26} />,
    title: 'Rescuing surplus food',
    description:
      'Food businesses can make safe, edible surplus available instead of allowing valuable food to go to waste.',
    image: '/images/01-rescuing-surplus-food.jpg',
    tag: 'FOOD RECOVERY'
  },
  {
    number: '02',
    icon: <Users size={26} />,
    title: 'Supporting communities',
    description:
      'Verified recipient organisations can discover available donations and request food that meets their communities’ needs.',
    image: '/images/02-supporting-communities.jpg',
    tag: 'COMMUNITY SUPPORT'
  },
  {
    number: '03',
    icon: <Recycle size={26} />,
    title: 'Reducing food waste',
    description:
      'Redistributing edible surplus encourages responsible consumption and makes better use of existing food resources.',
    image: '/images/03-reducing-food-waste.jpg',
    tag: 'WASTE REDUCTION'
  }
];

const sdgGoals = [
  {
    number: '02',
    title: 'Zero Hunger',
    description:
      'Helping improve access to available food by connecting surplus donors with organisations supporting people in need.',
    icon: <HandHeart size={25} />,
    className: 'impact-sdg-hunger'
  },
  {
    number: '12',
    title: 'Responsible Consumption and Production',
    description:
      'Encouraging responsible food use by giving edible surplus another purpose instead of letting it go to waste.',
    icon: <Recycle size={25} />,
    className: 'impact-sdg-consumption'
  },
  {
    number: '17',
    title: 'Partnerships for the Goals',
    description:
      'Building cooperation between food businesses, recipient organisations and volunteers to make redistribution possible.',
    icon: <HeartHandshake size={25} />,
    className: 'impact-sdg-partnership'
  }
];

const measurements = [
  {
    icon: <PackageCheck size={23} />,
    title: 'Food rescued',
    description: 'The quantity of food successfully donated and collected.'
  },
  {
    icon: <Users size={23} />,
    title: 'Organisations reached',
    description: 'Verified recipient organisations participating in FoodLink.'
  },
  {
    icon: <Recycle size={23} />,
    title: 'Successful redistributions',
    description: 'Donations that complete the collection and handover process.'
  },
  {
    icon: <ChartNoAxesCombined size={23} />,
    title: 'Food waste prevented',
    description: 'Recorded surplus food redirected towards useful consumption.'
  }
];

export default function Impact() {
  return (
    <main className="impact-page">

      {/* HERO */}
      <section className="impact-hero">

        <div className="impact-hero-content">
          <span className="section-kicker">
            OUR PURPOSE. OUR RESPONSIBILITY.
          </span>

          <h1>
            Turning surplus food into
            <span> meaningful impact.</span>
          </h1>

          <p>
            FoodLink exists to address two connected challenges:
            edible food going to waste and communities facing
            barriers to accessing food. We bring people and
            organisations together to make redistribution possible.
          </p>

          <div className="impact-hero-actions">
            <Link to="/register" className="button button-orange">
              Be part of the change
              <ArrowRight size={18} />
            </Link>

            <Link to="/how-it-works" className="impact-text-link">
              Discover how it works
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="impact-hero-note">
            <Leaf size={19} />
            <span>
              Rescue food. Nourish communities. Reduce waste.
            </span>
          </div>
        </div>

        <div className="impact-hero-visual">
          <img
            src="/images/02-supporting-communities.jpg"
            alt="Food support making a difference in the community"
          />

          <div className="impact-image-caption">
            <HandHeart size={21} />
            <div>
              <strong>Food with a purpose</strong>
              <span>Every successful rescue matters.</span>
            </div>
          </div>
        </div>

      </section>

      {/* IMPACT INTRODUCTION */}
      <section className="impact-intro">

        <div className="impact-intro-heading">
          <span className="section-kicker">WHY FOODLINK MATTERS</span>

          <h2>
            A better destination for
            <span> good food.</span>
          </h2>
        </div>

        <p>
          Food that is still safe to eat should have an opportunity
          to serve a purpose. By making surplus food visible and
          connecting it to organisations that need it, FoodLink
          supports a more connected and responsible food system.
        </p>

      </section>

      {/* IMPACT AREAS */}
      <section className="impact-areas-section">

        <div className="impact-section-heading">
          <div>
            <span className="section-kicker">WHERE CHANGE BEGINS</span>
            <h2>Three ways FoodLink creates impact.</h2>
          </div>

          <p>
            From identifying surplus food to completing a
            redistribution, every stage contributes to the mission.
          </p>
        </div>

        <div className="impact-areas-grid">

          {impactAreas.map((area) => (
            <article className="impact-area-card" key={area.number}>

              <div className="impact-area-image">
                <img src={area.image} alt={area.title} />

                <span className="impact-area-number">
                  {area.number}
                </span>
              </div>

              <div className="impact-area-content">

                <span className="impact-area-tag">
                  {area.tag}
                </span>

                <div className="impact-area-icon">
                  {area.icon}
                </div>

                <h3>{area.title}</h3>

                <p>{area.description}</p>

              </div>

            </article>
          ))}

        </div>

      </section>

      {/* SDG ALIGNMENT */}
      <section className="impact-sdg-section">

        <div className="impact-sdg-heading">
          <span className="section-kicker">OUR GLOBAL COMMITMENT</span>

          <h2>
            Contributing to the
            <span> Sustainable Development Goals.</span>
          </h2>

          <p>
            FoodLink's mission contributes to the United Nations
            Sustainable Development Goals through food recovery,
            responsible resource use and collaboration.
          </p>
        </div>

        <div className="impact-sdg-grid">

          {sdgGoals.map((goal) => (
            <article
              className={`impact-sdg-card ${goal.className}`}
              key={goal.number}
            >

              <div className="impact-sdg-top">
                <span className="impact-sdg-number">
                  {goal.number}
                </span>

                {goal.icon}
              </div>

              <h3>{goal.title}</h3>

              <p>{goal.description}</p>

            </article>
          ))}

        </div>

      </section>

      {/* MEASURING IMPACT */}
      <section className="impact-measure-section">

        <div className="impact-measure-visual">
          <img
            src="/images/03-reducing-food-waste.jpg"
            alt="Protecting the environment by reducing food waste"
          />
        </div>

        <div className="impact-measure-content">

          <span className="section-kicker">
            ACCOUNTABILITY AND TRANSPARENCY
          </span>

          <h2>
            Impact should be
            <span> measured, not assumed.</span>
          </h2>

          <p>
            We believe meaningful impact must be supported by
            actual records. FoodLink is designed to track the
            journey of donations from listing to collection,
            helping us understand what has genuinely been achieved.
          </p>

          <div className="impact-measure-list">

            {measurements.map((item) => (
              <div className="impact-measure-item" key={item.title}>

                <div className="impact-measure-icon">
                  {item.icon}
                </div>

                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>

              </div>
            ))}

          </div>

          <div className="impact-measure-note">
            <Scale size={19} />
            <span>
              Impact figures will reflect verified platform activity,
              not estimates or invented statistics.
            </span>
          </div>

        </div>

      </section>

      {/* FINAL CTA */}
      <section className="impact-final-cta">

        <div className="impact-final-icon">
          <HeartHandshake size={34} />
        </div>

        <span className="section-kicker">
          BE PART OF THE SOLUTION
        </span>

        <h2>
          Good food deserves
          <span> a better destination.</span>
        </h2>

        <p>
          Whether you are a donor, recipient organisation or
          volunteer, you can help create a more responsible
          food system.
        </p>

        <div className="impact-final-actions">

          <Link to="/register" className="button button-orange">
            Join FoodLink
            <ArrowRight size={18} />
          </Link>

          <Link to="/how-it-works" className="impact-final-link">
            Learn how it works
          </Link>

        </div>

      </section>

    </main>
  );
}
