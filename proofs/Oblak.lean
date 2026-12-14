-- Run with Lean 4.12.0. No Mathlib or external dependencies.
import Std

-- A layer lists the lit columns in the front (J) and side (O) views.
-- Cross the two lists to get all voxels on that level.
abbrev Layer := List Nat × List Nat
abbrev Address := Nat × Nat
abbrev Losses := Address × Address
def bar := List.range 13
def stem := [8,9,10]
def hook := [0,1,2,8,9,10]
def rim := [0,1,2,10,11,12]
def cap := [3,4,5,6,7,8,9]
def bevel := [1,2,3,4,5,6,7,8,9,10,11]

def layers : List Layer :=
  [(bar,cap), (bar,bevel), (bar,bar),
   (stem,[0,1,2,3,9,10,11,12])] ++
  List.replicate 7 (stem,rim) ++
  [(hook,rim), (hook,rim), (hook,[0,1,2,3,9,10,11,12]),
   (List.range 11,bar), ([1,2,3,4,5,6,7,8,9],bevel), ([3,4,5,6,7],cap)]

-- The first three entries suffice, even after losing two addresses.
def tripleOK : List Nat → Bool
  | a :: b :: c :: _ => a != b && a != c && b != c
  | _ => false

theorem backup {xs : List Nat} (h : tripleOK xs = true) (k l : Nat) :
    ∃ i ∈ xs, i ≠ k ∧ i ≠ l := by
  match xs with
  | [] | [_] | [_,_] => simp [tripleOK] at h
  | a :: b :: c :: rest =>
    simp [tripleOK] at h
    by_cases ha : a ≠ k ∧ a ≠ l
    · exact ⟨a, by simp, ha⟩
    by_cases hb : b ≠ k ∧ b ≠ l
    · exact ⟨b, by simp, hb⟩
    exact ⟨c, by simp, by omega⟩

theorem redundancy : ∀ r ∈ layers, tripleOK r.1 = true ∧ tripleOK r.2 = true := by
  decide

-- A matching counterexample: row 5, first column of O. Exactly these
-- three addresses hold this pixel. Losing all three makes it unreadable.
theorem three_can_break :
    let r := (stem, rim)
    r ∈ layers ∧ 0 ∈ r.2 ∧
    ¬ ∃ x ∈ r.1, (x, 0) ∉ ([(8,0),(9,0),(10,0)] : List Address) := by
  simp [layers, stem, rim]

-- A pixel survives f failures if its copies occupy more than f distinct servers.
theorem survives {copies down : List Nat} (unique : copies.Nodup)
    (budget : down.length < copies.length) : ∃ i ∈ copies, i ∉ down := by
  induction copies generalizing down with
  | nil => simp at budget
  | cons a rest ih =>
    obtain ⟨fresh, distinct⟩ := List.nodup_cons.mp unique
    by_cases lost : a ∈ down
    · have smaller : (down.erase a).length < rest.length := by
        rw [List.length_erase_of_mem lost]
        have := List.length_pos_of_mem lost
        simp only [List.length_cons] at budget
        omega
      obtain ⟨i, hi, live⟩ := ih distinct smaller
      have ne : i ≠ a := by intro e; exact fresh (e ▸ hi)
      exact ⟨i, List.mem_cons_of_mem _ hi, fun h => live ((List.mem_erase_of_ne ne).mpr h)⟩
    · exact ⟨a, by simp, lost⟩

-- Column 13 is reserved for O-only servers. Each new server holds one pixel.
def sideCopies (r : Layer) :=
  if r.1.length = 3 then r.1 ++ [13] else r.1

theorem placement : ∀ r ∈ layers,
    r.2.Nodup ∧ 4 ≤ r.2.length ∧
    (sideCopies r).Nodup ∧ 4 ≤ (sideCopies r).length := by
  decide

theorem extraServers : layers.foldl
    (fun n r => n + ((sideCopies r).length - r.1.length) * r.2.length) 0 = 50 := by
  decide

theorem reinforced (r : Layer) (hr : r ∈ layers)
    (down : List Address) (budget : down.length ≤ 3) :
    (∀ x, (∃ z ∈ r.2, x ∈ r.1 ∧ (x,z) ∉ down) ↔ x ∈ r.1) ∧
    (∀ z, (∃ x ∈ sideCopies r, z ∈ r.2 ∧ (x,z) ∉ down) ↔ z ∈ r.2) := by
  obtain ⟨uz, nz, ux, nx⟩ := placement r hr
  constructor
  · intro x
    refine ⟨fun ⟨_, _, h, _⟩ => h, fun h => ?_⟩
    obtain ⟨z, hz, live⟩ := survives (down := down.map Prod.snd) uz
      (by rw [List.length_map]; omega)
    exact ⟨z, hz, h, fun e => live (List.mem_map.mpr ⟨(x,z), e, rfl⟩)⟩
  · intro z
    refine ⟨fun ⟨_, _, h, _⟩ => h, fun h => ?_⟩
    obtain ⟨x, hx, live⟩ := survives (down := down.map Prod.fst) ux
      (by rw [List.length_map]; omega)
    exact ⟨x, hx, h, fun e => live (List.mem_map.mpr ⟨(x,z), e, rfl⟩)⟩

theorem four_can_break :
    let r := (stem, rim)
    layers[4]? = some r ∧ 0 ∈ r.2 ∧
    ¬ ∃ x ∈ sideCopies r, (x, 0) ∉ ([(8,0),(9,0),(10,0),(13,0)] : List Address) := by
  decide

-- Each independent component has a good outcomes and b bad outcomes,
-- all equally likely. Clear denominators in (a/(a+b))^n ≤ a/(a+n*b).
theorem bound (a b n : Nat) : a^n * (a + n*b) ≤ a * (a+b)^n := by
  induction n with
  | zero => simp
  | succ n ih =>
    calc
      _ = a^n * (a * (a + n*b) + a*b) := by
        rw [Nat.pow_succ, Nat.succ_mul, ← Nat.add_assoc, Nat.mul_assoc, Nat.mul_add a (a+n*b)]
      _ ≤ a^n * (a * (a + n*b) + (a+n*b)*b) := by
        exact Nat.mul_le_mul_left _ (Nat.add_le_add_left
          (Nat.mul_le_mul_right b (Nat.le_add_right a _)) _)
      _ = a^n * (a + n*b) * (a+b) := by
        rw [Nat.mul_assoc, Nat.mul_add (a+n*b) a b, Nat.mul_comm a (a+n*b)]
      _ ≤ _ := by
        rw [Nat.pow_succ, ← Nat.mul_assoc a]
        exact Nat.mul_le_mul_right _ ih

-- For any positive k, eventually the chance all components work is ≤ 1/k.
theorem all_healthy_vanishes (a b : Nat) (ha : 0 < a) (hb : 0 < b) :
    ∀ k : Nat, 0 < k → ∃ N, ∀ n ≥ N, k * a^n ≤ (a+b)^n := by
  intro k _
  refine ⟨a*k, ?_⟩
  intro n hn
  apply Nat.le_of_mul_le_mul_left _ ha
  calc
    _ = a^n * (a*k) := by ac_rfl
    _ ≤ a^n * (a+n*b) := by
      apply Nat.mul_le_mul_left
      exact Nat.le_trans hn (Nat.le_trans (Nat.le_mul_of_pos_right n hb) (Nat.le_add_left _ _))
    _ ≤ _ := bound a b n

-- Verify rounding to 61.3% for at least one failure by bounding
-- the complementary probability between 38.65% and 38.75%.
set_option exponentiation.threshold 1024
theorem risk_950 :
    3865 * 1000^950 < 10000 * 999^950 ∧
    10000 * 999^950 ≤ 3875 * 1000^950 := by
  decide

-- Each server stores one lit pixel of J and one of O on the same row.
-- The server address within a row is the pair of image columns.
def stores (r : Layer) (x z : Nat) : Prop :=
  x ∈ r.1 ∧ z ∈ r.2

def fleetSize := layers.foldl
  (fun n r => n + r.1.length * r.2.length) 0

theorem fleet : fleetSize = 950 := by
  decide

-- With 999 good outcomes out of 1000 per independent server, for
-- any positive k, eventually P(all healthy) is at most 1/k.
theorem fleet_risk (k : Nat) (hk : 0 < k) :
    ∃ N, ∀ n ≥ N, k * 999^n ≤ 1000^n := by
  have limit := all_healthy_vanishes 999 1
    (by decide) (by decide)
  exact limit k hk

def readJ (r : Layer) (down : Losses) (x : Nat) :=
  ∃ z, stores r x z ∧ (x,z) ≠ down.1 ∧ (x,z) ≠ down.2

theorem front {r : Layer} (hr : r ∈ layers)
    (d : Losses) (x : Nat) :
    readJ r d x ↔ x ∈ r.1 := by
  constructor
  · exact fun ⟨_, ⟨h,_⟩, _⟩ => h
  intro h
  have hz := (redundancy r hr).2
  obtain ⟨z, copy, p, q⟩ := backup hz d.1.2 d.2.2
  exact ⟨z, ⟨h,copy⟩,
    fun e => p (congrArg Prod.snd e),
    fun e => q (congrArg Prod.snd e)⟩

def readO (r : Layer) (down : Losses) (z : Nat) :=
  ∃ x, stores r x z ∧ (x,z) ≠ down.1 ∧ (x,z) ≠ down.2

theorem side {r : Layer} (hr : r ∈ layers)
    (d : Losses) (z : Nat) :
    readO r d z ↔ z ∈ r.2 := by
  constructor
  · exact fun ⟨_, ⟨_,h⟩, _⟩ => h
  intro h
  have hx := (redundancy r hr).1
  obtain ⟨x, copy, p, q⟩ := backup hx d.1.1 d.2.1
  exact ⟨x, ⟨copy,h⟩,
    fun e => p (congrArg Prod.fst e),
    fun e => q (congrArg Prod.fst e)⟩

-- The conclusion holds for any choice of two failed servers in each row.
theorem initials (r : Layer) (hr : r ∈ layers)
    (down : Losses) :
    (∀ x, readJ r down x ↔ x ∈ r.1) ∧
    (∀ z, readO r down z ↔ z ∈ r.2) := by
  constructor
  exact front hr down
  exact side hr down

-- Export the checked geometry for the browser.
#eval layers.map fun r => [r.1,r.2]
