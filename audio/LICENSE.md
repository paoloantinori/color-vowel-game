# Licenza dei campioni audio

I file in `audio/sa/` e i dati in `audio/manifest.json` provengono da [Sounds American](https://soundsamerican.net) e sono rilasciati dall'autore con licenza [Creative Commons Attribuzione-NonCommerciale-NonOpereDerivate 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/).

I file audio sono ridistribuiti **cosi' come sono**, senza tagli, ricodifica o normalizzazione: ogni file conserva il nome-hash originale con cui e' pubblicato su `https://soundsamerican.net/audio/words/<hash>.mp3`, e il manifest riporta la pagina di origine di ogni parola.

Questi file **non sono coperti dalla licenza MIT del codice** di questo repository, che vale per tutto il resto. Uso non commerciale (progetto personale di studio, senza pubblicita').

Fonte: pagine delle vocali di Sounds American, scaricate con `tools/fetch-sounds-american.py` nel dicembre 2026.

## Campioni generati (`audio/gen/`)

I file in `audio/gen/` non provengono da Sounds American: sono sintesi vocale generata localmente con [Kokoro-82M](https://huggingface.co/mlx-community/Kokoro-82M-bf16) (conversione MLX di hexgrad/Kokoro-82M), licenza [Apache-2.0](https://huggingface.co/mlx-community/Kokoro-82M-bf16/blob/main/LICENSE), voce `am_michael`, tramite il motore mlx-audio di [VoiceStudio](https://github.com/debpalash/VoiceStudio) in esecuzione locale. La licenza Apache-2.0 del modello permette l'uso e la pubblicazione dell'audio generato.

Sono opere nostre, non derivate da nessun file di Sounds American (nessun file di `audio/sa/` e' stato usato come riferimento vocale o di condizionamento, come richiede la licenza CC BY-NC-ND di Sounds American): la conversione in mp3 mono e' conversione di un file nostro. Sono coperti dalla licenza MIT del codice. Ogni voce generata e' marcata nel manifest con `synthetic: true` e con motore, modello e voce.

Generazione: `tools/gen-samples.py` (ricalcola l'insieme dal codice, una richiesta alla volta, riprendibile) nel dicembre 2026.
