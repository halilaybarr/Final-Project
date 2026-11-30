import React from "react";
import "./About.css";
import profileImage from "../../assets/images/halil-aybar.jpeg";

const SKILLS = [
  "React",
  "JavaScript (ES2022)",
  "Node.js",
  "REST APIs",
  "Accessible UI",
];

const About = () => (
  <section className="about" aria-labelledby="about-heading">
    <div className="about__container">
      <div className="about__avatar">
        <img
          src={profileImage}
          alt="Halil Aybar smiling by the water at sunset"
          className="about__image"
        />
      </div>

      <div className="about__content">
        <p className="about__eyebrow">About the author</p>
        <h2 id="about-heading" className="about__title">
          Hi, I&apos;m Halil Aybar
        </h2>
        <p className="about__description">
          I&apos;m a full-stack web developer focused on building responsive,
          thoughtfully designed applications with React, modern JavaScript, and
          Node.js. I care deeply about clean architecture, reliable API
          integrations, and interfaces that feel effortless to use.
        </p>
        <p className="about__description">
          Through TripleTen&apos;s intensive software engineering program, I
          built end-to-end applications spanning frontend design systems,
          authentication flows, third-party API orchestration, and production
          deployments.
        </p>

        <ul className="about__skills" aria-label="Core technologies">
          {SKILLS.map((skill) => (
            <li key={skill} className="about__skill">
              {skill}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default About;
