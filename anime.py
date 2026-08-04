def predict_anemia(hb):

    hb = float(hb)

    if hb >= 11:
        return "Normal"

    elif hb >= 10:
        return "Mild"

    elif hb >= 7:
        return "Moderate"

    else:
        return "Severe"
    training
