
import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  Check,
  Heart,
  Mail,
  Sparkles,
} from "lucide-react";
import "./WeddingRSVPSection.css";

type Attendance = "yes" | "no" | "";

type RSVPForm = {
  name: string;
  attendance: Attendance;
  guests: string;
  meal: string;
  dietary: string;
  message: string;
};

const initialForm: RSVPForm = {
  name: "",
  attendance: "",
  guests: "1",
  meal: "",
  dietary: "",
  message: "",
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.15,
    },
  },
};

const fieldReveal = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export default function WeddingRSVPSection() {
  const shouldReduceMotion = useReducedMotion();

  const [form, setForm] = useState<RSVPForm>(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const updateField = <K extends keyof RSVPForm>(
    key: K,
    value: RSVPForm[K],
  ) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleAttendance = (value: Attendance) => {
    setForm((current) => ({
      ...current,
      attendance: value,
      guests: value === "yes" ? current.guests : "1",
      meal: value === "yes" ? current.meal : "",
      dietary: value === "yes" ? current.dietary : "",
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError("");

    if (!form.attendance) {
      setError("Please let us know if you can join us.");
      return;
    }

    if (form.attendance === "yes" && !form.meal) {
      setError("Please select your preferred meal.");
      return;
    }

    setSubmitting(true);

    try {
      /*
       * Replace this block with your API / Firebase / Supabase request.
       *
       * Example:
       * await fetch("/api/rsvp", {
       *   method: "POST",
       *   headers: { "Content-Type": "application/json" },
       *   body: JSON.stringify(form),
       * });
       */

      await new Promise((resolve) => setTimeout(resolve, 800));

      console.log("Wedding RSVP:", form);

      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm(initialForm);
    setSubmitted(false);
    setError("");
  };

  return (
    <section
      className="wedding-rsvp"
      id="rsvp"
      aria-labelledby="rsvp-title"
    >
      {/* Decorative background */}
      <div className="rsvp-grain" aria-hidden="true" />
      <div className="rsvp-decoration" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      {/* Header */}
      <header className="rsvp-header">
        <div className="rsvp-header__brand">
          <Heart size={13} strokeWidth={1.2} />
          <span>THE WEDDING INVITATION</span>
        </div>

        <span className="rsvp-header__edition">
          A PERSONAL REPLY · 2026
        </span>
      </header>

      <div className="rsvp-layout">
        {/* Invitation copy */}
        <motion.div
          className="rsvp-invitation"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="rsvp-overline">
            WITH LOVE, WE INVITE YOU
          </span>

          <h2 id="rsvp-title">
            We'd love
            <br />
            <em>to have you.</em>
          </h2>

          <div className="rsvp-invitation__divider">
            <span />
            <Sparkles size={12} strokeWidth={1} />
            <span />
          </div>

          <p className="rsvp-invitation__description">
            Your presence would mean the world to us.
            Kindly let us know if you'll be joining
            our celebration.
          </p>

          <div className="rsvp-invitation__details">
            <span>THE CELEBRATION</span>
            <p>
              Saturday, December 12
              <br />
              2026 · 5:00 PM
            </p>
          </div>

          <div className="rsvp-invitation__signature">
            <span>With all our love,</span>
            <strong>Emily & James</strong>
          </div>

          <div className="rsvp-stamp" aria-hidden="true">
            <span>LOVE</span>
            <Heart size={17} strokeWidth={1} />
            <span>ALWAYS</span>
          </div>
        </motion.div>

        {/* Form / Success */}
        <div className="rsvp-form-area">
          <AnimatePresence mode="wait">
            {!submitted ? (
              <motion.form
                key="form"
                className="rsvp-form"
                onSubmit={handleSubmit}
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35 }}
              >
                <motion.div
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                  className="rsvp-form__fields"
                >
                  {/* Name */}
                  <motion.div
                    variants={fieldReveal}
                    className="rsvp-field"
                  >
                    <label htmlFor="rsvp-name">
                      YOUR NAME <span>*</span>
                    </label>

                    <input
                      id="rsvp-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="As it appears on your invitation"
                      value={form.name}
                      onChange={(event) =>
                        updateField("name", event.target.value)
                      }
                      required
                    />
                  </motion.div>

                  {/* Attendance */}
                  <motion.div
                    variants={fieldReveal}
                    className="rsvp-field"
                  >
                    <fieldset className="rsvp-attendance">
                      <legend>
                        WILL YOU BE JOINING US? <span>*</span>
                      </legend>

                      <div className="rsvp-attendance__options">
                        <button
                          type="button"
                          className={`rsvp-choice ${
                            form.attendance === "yes" ? "is-selected" : ""
                          }`}
                          aria-pressed={form.attendance === "yes"}
                          onClick={() => handleAttendance("yes")}
                        >
                          <span className="rsvp-choice__icon">
                            {form.attendance === "yes" && (
                              <Check size={12} />
                            )}
                          </span>
                          <span>Joyfully Accept</span>
                        </button>

                        <button
                          type="button"
                          className={`rsvp-choice ${
                            form.attendance === "no" ? "is-selected" : ""
                          }`}
                          aria-pressed={form.attendance === "no"}
                          onClick={() => handleAttendance("no")}
                        >
                          <span className="rsvp-choice__icon">
                            {form.attendance === "no" && (
                              <Check size={12} />
                            )}
                          </span>
                          <span>Regretfully Decline</span>
                        </button>
                      </div>
                    </fieldset>
                  </motion.div>

                  {/* Conditional fields */}
                  <AnimatePresence>
                    {form.attendance === "yes" && (
                      <motion.div
                        className="rsvp-conditional"
                        initial={
                          shouldReduceMotion
                            ? false
                            : { opacity: 0, height: 0, y: 10 }
                        }
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -8 }}
                        transition={{ duration: 0.35 }}
                      >
                        <div className="rsvp-field">
                          <label htmlFor="rsvp-guests">
                            NUMBER OF GUESTS <span>*</span>
                          </label>

                          <select
                            id="rsvp-guests"
                            name="guests"
                            value={form.guests}
                            onChange={(event) =>
                              updateField("guests", event.target.value)
                            }
                            required
                          >
                            <option value="1">1 Guest</option>
                            <option value="2">2 Guests</option>
                            <option value="3">3 Guests</option>
                            <option value="4">4 Guests</option>
                          </select>
                        </div>

                        <div className="rsvp-field">
                          <label htmlFor="rsvp-meal">
                            YOUR DINNER PREFERENCE <span>*</span>
                          </label>

                          <select
                            id="rsvp-meal"
                            name="meal"
                            value={form.meal}
                            onChange={(event) =>
                              updateField("meal", event.target.value)
                            }
                            required
                          >
                            <option value="" disabled>
                              Select your preferred meal
                            </option>
                            <option value="beef">Beef</option>
                            <option value="fish">Fish</option>
                            <option value="vegetarian">Vegetarian</option>
                          </select>
                        </div>

                        <div className="rsvp-field">
                          <label htmlFor="rsvp-dietary">
                            DIETARY REQUIREMENTS
                          </label>

                          <input
                            id="rsvp-dietary"
                            name="dietary"
                            type="text"
                            placeholder="Allergies or special requests"
                            value={form.dietary}
                            onChange={(event) =>
                              updateField("dietary", event.target.value)
                            }
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Message */}
                  <motion.div
                    variants={fieldReveal}
                    className="rsvp-field"
                  >
                    <label htmlFor="rsvp-message">
                      A NOTE FOR THE COUPLE
                    </label>

                    <textarea
                      id="rsvp-message"
                      name="message"
                      rows={3}
                      placeholder="Leave us a little love..."
                      value={form.message}
                      onChange={(event) =>
                        updateField("message", event.target.value)
                      }
                    />
                  </motion.div>

                  {/* Error */}
                  <AnimatePresence>
                    {error && (
                      <motion.p
                        className="rsvp-error"
                        role="alert"
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {/* Submit */}
                  <motion.div variants={fieldReveal}>
                    <button
                      className="rsvp-submit"
                      type="submit"
                      disabled={submitting}
                    >
                      <span>
                        {submitting
                          ? "SENDING YOUR REPLY..."
                          : "SEND YOUR REPLY"}
                      </span>

                      <span className="rsvp-submit__icon">
                        <ArrowRight size={16} strokeWidth={1.2} />
                      </span>
                    </button>

                    <p className="rsvp-form__footnote">
                      KINDLY RESPOND BY NOVEMBER 20, 2026
                    </p>
                  </motion.div>
                </motion.div>
              </motion.form>
            ) : (
              <motion.div
                key="success"
                className="rsvp-success"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
                role="status"
                aria-live="polite"
              >
                <motion.div
                  className="rsvp-success__icon"
                  initial={{ scale: 0.7, rotate: -15 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 150,
                    damping: 12,
                  }}
                >
                  <Mail size={24} strokeWidth={1} />
                </motion.div>

                <span className="rsvp-success__eyebrow">
                  YOUR REPLY HAS BEEN RECEIVED
                </span>

                <h3>
                  Thank you,
                  <br />
                  <em>{form.name.split(" ")[0]}.</em>
                </h3>

                <div className="rsvp-success__divider">
                  <span />
                  <Heart size={12} strokeWidth={1} />
                  <span />
                </div>

                <p>
                  {form.attendance === "yes"
                    ? "We can't wait to celebrate this special day with you. Thank you for being part of our story."
                    : "We will miss you dearly, but your love and wishes mean so much to us. Thank you for letting us know."}
                </p>

                <span className="rsvp-success__signature">
                  WITH LOVE, EMILY & JAMES
                </span>

                <button
                  type="button"
                  className="rsvp-success__edit"
                  onClick={resetForm}
                >
                  EDIT YOUR RESPONSE
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer */}
      <footer className="rsvp-footer">
        <span>MADE WITH LOVE</span>

        <div className="rsvp-footer__center">
          <Heart size={11} strokeWidth={1} />
          <span>EMILY & JAMES</span>
        </div>

        <span>DECEMBER 12, 2026</span>
      </footer>
    </section>
  );
}
