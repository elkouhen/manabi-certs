//! Révision espacée (boîtes de Leitner).
use chrono::{Days, NaiveDate};

const INTERVALS: [u64; 6] = [1, 4, 8, 16, 30, 45];
/// Part de maîtrise accordée à chaque boîte.
const MASTERY: [f64; 6] = [0.0, 0.4, 0.6, 0.8, 0.9, 1.0];

pub fn next_box(current: Option<u8>, correct: bool) -> u8 {
    match (current, correct) {
        (_, false) => 0,
        (None, true) => 1,
        (Some(b), true) => (b + 1).min(5),
    }
}

/// Prochaine révision, au plus tard la veille de l'examen.
pub fn due_on(level: u8, today: NaiveDate, exam: Option<NaiveDate>) -> NaiveDate {
    let due = today + Days::new(INTERVALS[level.min(5) as usize]);
    match exam.and_then(|e| e.pred_opt()) {
        Some(eve) if eve > today => due.min(eve),
        _ => due,
    }
}

pub fn mastery(level: u8) -> f64 {
    MASTERY[level.min(5) as usize]
}

#[cfg(test)]
mod tests {
    use super::*;

    fn day(s: &str) -> NaiveDate {
        s.parse().unwrap()
    }

    #[test]
    fn success_climbs_and_failure_resets() {
        assert_eq!(next_box(None, true), 1);
        assert_eq!(next_box(Some(3), true), 4);
        assert_eq!(next_box(Some(5), true), 5);
        assert_eq!(next_box(Some(5), false), 0);
        assert_eq!(next_box(None, false), 0);
    }

    #[test]
    fn a_mistake_comes_back_tomorrow() {
        assert_eq!(due_on(0, day("2026-12-31"), None), day("2027-01-01"));
        assert_eq!(due_on(1, day("2026-12-01"), None), day("2026-12-05"));
        assert_eq!(due_on(5, day("2026-12-01"), None), day("2027-01-15"));
    }

    #[test]
    fn reviews_land_before_the_exam() {
        let today = day("2026-12-01");
        assert_eq!(due_on(5, today, Some(day("2026-12-10"))), day("2026-12-09"));
        // Examen demain, aujourd'hui ou passé : plus rien à avancer.
        assert_eq!(due_on(0, today, Some(day("2026-12-02"))), day("2026-12-02"));
        assert_eq!(due_on(1, today, Some(day("2026-11-01"))), day("2026-12-05"));
    }
}
