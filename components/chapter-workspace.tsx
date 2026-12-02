"use client";

import { useEffect, useState } from "react";
import LearningLab from "./learning-lab";
import FoundationsLab from "./foundations-lab";
import PreparationLab from "./preparation-lab";
import RegressionLab from "./regression-lab";
import ClassificationLab from "./classification-lab";
import ClassicalLab from "./classical-lab";
import UnsupervisedLab from "./unsupervised-lab";
import NeuralLab from "./neural-lab";
import VisionLab from "./vision-lab";
import LanguageLab from "./language-lab";
import TimeSeriesLab from "./time-series-lab";
import ReinforcementLab from "./reinforcement-lab";
import ResponsibleLab from "./responsible-lab";

function FoundationArtwork() {
  return (
    <svg
      className="chapter-art foundation-art"
      viewBox="0 0 260 130"
      aria-hidden="true"
    >
      <g className="art-grid">
        <path d="M25 30H235M25 65H235M25 100H235M60 15V115M130 15V115M200 15V115" />
      </g>
      <path className="art-vector" d="M60 100L130 45L200 78" />
      <circle cx="60" cy="100" r="5" />
      <circle cx="130" cy="45" r="6" />
      <circle cx="200" cy="78" r="5" />
      <circle className="art-hollow" cx="93" cy="69" r="4" />
      <circle className="art-hollow" cx="171" cy="42" r="4" />
    </svg>
  );
}

function LearningArtwork() {
  return (
    <svg
      className="chapter-art learning-art"
      viewBox="0 0 260 130"
      aria-hidden="true"
    >
      <g className="art-grid">
        <path d="M25 30H235M25 65H235M25 100H235" />
      </g>
      <path className="art-fit" d="M28 105L230 28" />
      <g>
        <circle cx="47" cy="92" r="5" />
        <circle cx="76" cy="81" r="5" />
        <circle cx="107" cy="78" r="5" />
        <circle cx="136" cy="55" r="5" />
        <circle cx="166" cy="61" r="5" />
        <circle cx="201" cy="33" r="5" />
        <circle cx="222" cy="36" r="5" />
      </g>
    </svg>
  );
}

export default function ChapterWorkspace() {
  type Chapter = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
  const [chapter, setChapter] = useState<Chapter | null>(null);
  useEffect(() => {
    function syncChapter() {
      const match = window.location.hash.match(/^#chapter-(1[0-3]|[1-9])$/);
      setChapter(match ? (Number(match[1]) as Chapter) : null);
    }
    syncChapter();
    window.addEventListener("popstate", syncChapter);
    window.addEventListener("hashchange", syncChapter);
    return () => {
      window.removeEventListener("popstate", syncChapter);
      window.removeEventListener("hashchange", syncChapter);
    };
  }, []);
  function openChapter(next: Chapter | null) {
    const url =
      window.location.pathname +
      window.location.search +
      (next ? `#chapter-${next}` : "");
    window.history.pushState(null, "", url);
    setChapter(next);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  if (chapter !== null)
    return (
      <div className="chapter-workspace">
        <button
          className="back-to-chapters"
          type="button"
          onClick={() => openChapter(null)}
        >
          All chapters
        </button>
        {chapter === 2 ? (
          <LearningLab />
        ) : chapter === 1 ? (
          <FoundationsLab />
        ) : chapter === 3 ? (
          <PreparationLab />
        ) : chapter === 4 ? (
          <RegressionLab />
        ) : chapter === 5 ? (
          <ClassificationLab />
        ) : chapter === 6 ? (
          <ClassicalLab />
        ) : chapter === 7 ? (
          <UnsupervisedLab />
        ) : chapter === 8 ? (
          <NeuralLab />
        ) : chapter === 9 ? (
          <VisionLab />
        ) : chapter === 10 ? (
          <LanguageLab />
        ) : chapter === 11 ? (
          <TimeSeriesLab />
        ) : chapter === 12 ? (
          <ReinforcementLab />
        ) : (
          <ResponsibleLab />
        )}
      </div>
    );

  return (
    <section
      className="chapter-workspace chapter-index"
      aria-labelledby="chapters-heading"
    >
      <div className="index-heading">
        <div>
          <div className="section-label">A FIELD GUIDE TO MACHINE LEARNING</div>
          <h1 id="chapters-heading">Learn by exploring.</h1>
        </div>
        <p>
          A collection of small experiments for building a deeper understanding
          of machine learning.
        </p>
      </div>
      <div className="index-label">
        <span>THE CHAPTERS</span>
        <span>SELECT A CHAPTER</span>
      </div>
      <div className="chapter-index-list">
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(1)}
        >
          <span className="entry-number">01</span>
          <span className="entry-copy">
            <span className="entry-meta">
              FOUNDATIONS <span>·</span> 11 EXPERIMENTS
            </span>
            <strong>
              Data &amp; mathematical
              <br className="desktop-break" /> foundations
            </strong>
            <span className="entry-question">
              How do we describe the world to a machine?
            </span>
          </span>
          <FoundationArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(2)}
        >
          <span className="entry-number">02</span>
          <span className="entry-copy">
            <span className="entry-meta">
              THE FUNDAMENTALS <span>·</span> 13 EXPERIMENTS
            </span>
            <strong>The learning process</strong>
            <span className="entry-question">
              How does a model improve from experience?
            </span>
          </span>
          <LearningArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(3)}
        >
          <span className="entry-number">03</span>
          <span className="entry-copy">
            <span className="entry-meta">
              DATA PREPARATION <span>·</span> 9 EXPERIMENTS
            </span>
            <strong>Preparing data</strong>
            <span className="entry-question">
              How do our data choices shape what a model learns?
            </span>
          </span>
          <FoundationArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(4)}
        >
          <span className="entry-number">04</span>
          <span className="entry-copy">
            <span className="entry-meta">
              PREDICTING VALUES <span>·</span> 6 EXPERIMENTS
            </span>
            <strong>Regression</strong>
            <span className="entry-question">
              How can we predict a numerical value?
            </span>
          </span>
          <LearningArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(5)}
        >
          <span className="entry-number">05</span>
          <span className="entry-copy">
            <span className="entry-meta">
              PREDICTING CATEGORIES <span>·</span> 9 EXPERIMENTS
            </span>
            <strong>Classification</strong>
            <span className="entry-question">
              How do models predict categories and make decisions?
            </span>
          </span>
          <FoundationArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(6)}
        >
          <span className="entry-number">06</span>
          <span className="entry-copy">
            <span className="entry-meta">
              CLASSICAL MODELS <span>·</span> 10 EXPERIMENTS
            </span>
            <strong>Classical machine-learning models</strong>
            <span className="entry-question">
              How do different algorithms learn from examples?
            </span>
          </span>
          <LearningArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(7)}
        >
          <span className="entry-number">07</span>
          <span className="entry-copy">
            <span className="entry-meta">
              FINDING STRUCTURE <span>·</span> 9 EXPERIMENTS
            </span>
            <strong>Unsupervised learning</strong>
            <span className="entry-question">
              How can we discover patterns without labels?
            </span>
          </span>
          <FoundationArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(8)}
        >
          <span className="entry-number">08</span>
          <span className="entry-copy">
            <span className="entry-meta">
              NEURAL NETWORKS <span>·</span> 13 EXPERIMENTS
            </span>
            <strong>Neural-network foundations</strong>
            <span className="entry-question">
              How do networks transform inputs and learn?
            </span>
          </span>
          <LearningArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(9)}
        >
          <span className="entry-number">09</span>
          <span className="entry-copy">
            <span className="entry-meta">
              IMAGES <span>·</span> 8 EXPERIMENTS
            </span>
            <strong>Computer vision</strong>
            <span className="entry-question">
              How do models represent and process images?
            </span>
          </span>
          <FoundationArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(10)}
        >
          <span className="entry-number">10</span>
          <span className="entry-copy">
            <span className="entry-meta">
              LANGUAGE MODELS <span>·</span> 12 EXPERIMENTS
            </span>
            <strong>Language models and generative AI</strong>
            <span className="entry-question">
              How do models represent and generate text?
            </span>
          </span>
          <LearningArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(11)}
        >
          <span className="entry-number">11</span>
          <span className="entry-copy">
            <span className="entry-meta">
              FORECASTING <span>·</span> 5 EXPERIMENTS
            </span>
            <strong>Time series and sequential decisions</strong>
            <span className="entry-question">
              How do models learn from time-ordered data?
            </span>
          </span>
          <LearningArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(12)}
        >
          <span className="entry-number">12</span>
          <span className="entry-copy">
            <span className="entry-meta">
              LEARNING FROM REWARDS <span>·</span> 8 EXPERIMENTS
            </span>
            <strong>Reinforcement learning</strong>
            <span className="entry-question">
              How can actions improve future rewards?
            </span>
          </span>
          <LearningArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
        <button
          type="button"
          className="chapter-entry"
          onClick={() => openChapter(13)}
        >
          <span className="entry-number">13</span>
          <span className="entry-copy">
            <span className="entry-meta">
              MODELS IN PRACTICE <span>·</span> 7 EXPERIMENTS
            </span>
            <strong>Responsible and practical ML</strong>
            <span className="entry-question">
              How do we evaluate and monitor models in use?
            </span>
          </span>
          <LearningArtwork />
          <span className="entry-action">Explore chapter</span>
        </button>
      </div>
    </section>
  );
}
