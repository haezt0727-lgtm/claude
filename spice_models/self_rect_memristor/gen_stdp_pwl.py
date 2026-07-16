"""
STDP pre/post random spike-train PWL generator (for Google Colab).

Generates two INDEPENDENT random spike trains (pre.pwl, post.pwl) to drive
a SPICE simulation (ngspice / LTspice / Spectre) for STDP experiments.

Each spike train:
  - window        = 100 us
  - ~10 spikes    (n_spikes, non-overlapping)
  - pulse width   = 660 ns
  - amplitude     = 1.8 V
  - finite rise/fall (2 ns) so the SPICE transient solver doesn't choke on
    an instantaneous edge

Output format: plain two-column "time value" text, one breakpoint per line,
compatible with:
  - ngspice / LTspice:  PWL file=pre_spike.pwl  (or PWL(file="...") )
  - Spectre: read the pairs into a `wave=[...]` array (see snippet at the
    bottom of this script), since Spectre pwl sources take an inline list.
"""

import numpy as np

# ---------------------------------------------------------------------
# Parameters
# ---------------------------------------------------------------------
WINDOW      = 100e-6   # total time window [s]
PULSE_WIDTH = 660e-9   # spike pulse width [s]
N_SPIKES    = 10        # number of spikes in the window
AMPLITUDE   = 1.8       # spike amplitude [V]
RISE_FALL   = 2e-9      # rise/fall time [s] (numerical convergence)
MIN_GAP     = 200e-9    # minimum spacing between the END of one spike and
                         # the START of the next [s] (avoid back-to-back merges)


def generate_spike_times(window, pulse_width, n_spikes, rise_fall, min_gap,
                          seed=None, max_attempts=20000):
    """Rejection-sample n_spikes non-overlapping pulse start times in [0, window]."""
    rng = np.random.default_rng(seed)
    full_width = 2 * rise_fall + pulse_width  # edge-to-edge duration of one spike
    lo, hi = 0.0, window - full_width
    if hi <= lo:
        raise ValueError("window too small for even one pulse of this width")

    starts = []
    attempts = 0
    while len(starts) < n_spikes and attempts < max_attempts:
        attempts += 1
        t0 = rng.uniform(lo, hi)
        ok = all(abs(t0 - s) >= full_width + min_gap for s in starts)
        if ok:
            starts.append(t0)

    if len(starts) < n_spikes:
        raise RuntimeError(
            f"Could not place {n_spikes} non-overlapping spikes in {window*1e6:.1f}us "
            f"after {max_attempts} attempts -- reduce n_spikes, pulse_width, or min_gap."
        )
    return np.sort(np.array(starts))


def build_pwl(spike_starts, window, pulse_width, amplitude, rise_fall):
    """Turn spike start times into a sorted list of (time, voltage) breakpoints."""
    pts = [(0.0, 0.0)]
    for t0 in spike_starts:
        t_rise_end = t0 + rise_fall
        t_fall_start = t_rise_end + pulse_width
        t_fall_end = t_fall_start + rise_fall
        pts += [
            (t0,            0.0),
            (t_rise_end,    amplitude),
            (t_fall_start,  amplitude),
            (t_fall_end,    0.0),
        ]
    if pts[-1][0] < window:
        pts.append((window, 0.0))
    return pts


def write_pwl_file(path, pts):
    with open(path, "w") as f:
        for t, v in pts:
            f.write(f"{t:.12e} {v:.6f}\n")


def make_spike_train(path, seed):
    starts = generate_spike_times(WINDOW, PULSE_WIDTH, N_SPIKES, RISE_FALL,
                                   MIN_GAP, seed=seed)
    pts = build_pwl(starts, WINDOW, PULSE_WIDTH, AMPLITUDE, RISE_FALL)
    write_pwl_file(path, pts)
    return starts, pts


if __name__ == "__main__":
    pre_starts,  pre_pts  = make_spike_train("pre_spike.pwl",  seed=1)
    post_starts, post_pts = make_spike_train("post_spike.pwl", seed=2)

    print("pre  spike start times [us]:", np.round(pre_starts * 1e6, 3))
    print("post spike start times [us]:", np.round(post_starts * 1e6, 3))

    # ---- quick visual check (Colab renders this inline) -----------------
    import matplotlib.pyplot as plt

    def as_xy(pts):
        arr = np.array(pts)
        return arr[:, 0] * 1e6, arr[:, 1]  # time in us

    fig, ax = plt.subplots(2, 1, figsize=(10, 4), sharex=True)
    x, y = as_xy(pre_pts);  ax[0].plot(x, y); ax[0].set_ylabel("pre [V]")
    x, y = as_xy(post_pts); ax[1].plot(x, y); ax[1].set_ylabel("post [V]")
    ax[1].set_xlabel("time [us]")
    for a in ax:
        a.set_ylim(-0.2, AMPLITUDE + 0.2)
        a.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.savefig("stdp_pwl_preview.png", dpi=120)
    plt.show()

    # ---- Spectre inline wave=[...] snippet (optional) --------------------
    def as_spectre_wave(pts):
        return "wave=[ \\\n" + " \\\n".join(
            f"    {t:.6e} {v:.4f}" for t, v in pts
        ) + " \\\n]"

    with open("pre_spike_spectre_wave.txt", "w") as f:
        f.write(as_spectre_wave(pre_pts))
    with open("post_spike_spectre_wave.txt", "w") as f:
        f.write(as_spectre_wave(post_pts))

    print("\nWrote: pre_spike.pwl, post_spike.pwl")
    print("Wrote: pre_spike_spectre_wave.txt, post_spike_spectre_wave.txt (Spectre wave=[...] snippets)")
    print("Wrote: stdp_pwl_preview.png")
