/**
 * @file ExperienceSection.tsx
 * @author Cerror
 * @description 过往经历与工程演进区块
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import React from 'react';
import { EXPERIENCES } from '../data/experience';
import { PROFILE } from '../data/profile';

/**
 * 过往经历时间轴组件
 */
const ExperienceSection: React.FC = () => {
  return (
    <section id="experience" className="section-block" aria-labelledby="experience-heading">
      <div className="section-rule">
        <h2 id="experience-heading" className="section-title">
          轨迹
        </h2>
        <span className="section-meta tabular">SINCE {PROFILE.sinceYear}</span>
      </div>

      <div className="experience-list">
        {EXPERIENCES.map((item) => (
          <article key={item.period} className="experience-row">
            <div className="experience-period tabular">{item.period}</div>
            <div className="experience-body">
              <div className="experience-header">
                <h3 className="experience-role">{item.role}</h3>
                <span className="experience-context tabular">{item.context}</span>
              </div>
              <p className="experience-summary">{item.summary}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default ExperienceSection;
