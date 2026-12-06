"use client";

import React from 'react';
import ProgramsGrid from '../components/Programs';

export default function Intern() {
  const heroTitle = "Intern with HHP";

  const internshipDetailsTitle = "Internship Details";
  const internshipDetails = [
    { label: "Duration", value: "3-6 months" },
    { label: "Type", value: "Remote (work from anywhere)" },
    { label: "Schedule", value: "Flexible hours — aside from weekly team calls" },
    { label: "Compensation", value: "Unpaid" },
  ];

  const howToApplyTitle = "How to Apply";
  const howToApplyText = "Applications for HHP internships are handled through Idealist. Browse our current opportunities and apply there.";
  const idealistUrl = "https://www.idealist.org/en/nonprofit/c1c1d9c63442410383c781f1c92afc7c-human-health-project-los-angeles#opportunities";
  const idealistButtonText = "View Internships on Idealist";

  return (
    <div style={styles.pageWrapper}>
      <section style={{
        ...styles.heroSection,
        backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(/media/2025/11/luca-bravo-9l_326FISzk-unsplash-1200x800.jpg)'
      }}>
        <div style={styles.heroOverlay}>
          <div style={styles.heroContainer}>
            <h1 style={styles.heroTitle}>{heroTitle}</h1>
          </div>
        </div>
      </section>

      <div style={styles.mainContainer}>
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>{internshipDetailsTitle}</h2>
          <ul style={styles.detailsList}>
            {internshipDetails.map((detail, index) => (
              <li key={index} style={styles.detailItem}>
                <span style={styles.detailLabel}>{detail.label}:</span> {detail.value}
              </li>
            ))}
          </ul>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>{howToApplyTitle}</h2>
          <p style={styles.applyText}>{howToApplyText}</p>
          <a
            href={idealistUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${idealistButtonText} (opens in a new tab)`}
            style={styles.applyButton}
          >
            {idealistButtonText}
          </a>
        </section>

        <ProgramsGrid />
      </div>
    </div>
  );
}

// ============================================
// STYLES
// ============================================
const styles = {
  // Page Wrapper
  pageWrapper: {
    fontFamily: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    color: '#333',
    backgroundColor: '#fff',
    lineHeight: 1.6,
  },

  // Hero Section
  heroSection: {
    width: '100%',
    height: '280px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
  },
  heroOverlay: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    display: 'flex',
    alignItems: 'center',
  },
  heroContainer: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '0 40px',
    width: '100%',
  },
  heroTitle: {
    color: '#fff',
    fontSize: '36px',
    fontWeight: '700',
    margin: 0,
  },

  // Main Container
  mainContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px 40px 80px',
  },

  // Sections
  section: {
    marginBottom: '30px',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#222',
    marginBottom: '15px',
  },

  // Details List
  detailsList: {
    listStyle: 'disc',
    paddingLeft: '25px',
    margin: 0,
  },
  detailItem: {
    fontSize: '16px',
    color: '#444',
    marginBottom: '6px',
  },
  detailLabel: {
    textDecoration: 'underline',
  },

  // How to Apply
  applyText: {
    fontSize: '16px',
    color: '#444',
    marginBottom: '20px',
  },
  applyButton: {
    display: 'inline-block',
    backgroundColor: '#0077CC',
    color: '#fff',
    padding: '12px 28px',
    fontSize: '16px',
    fontWeight: '600',
    borderRadius: '4px',
    textDecoration: 'none',
    transition: 'background-color 0.2s ease',
  },
};