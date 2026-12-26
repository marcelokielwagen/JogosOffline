# Falas do tiozao, da policia e da Defesa Civil com as vozes do Windows. powershell -File fala.ps1 <pasta>
param($pasta)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
[void][Windows.Storage.Streams.DataReader,Windows.Storage.Streams,ContentType=WindowsRuntime]
$as=([System.WindowsRuntimeSystemExtensions].GetMethods()|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
function Esp($op,$t){$k=$as.MakeGenericMethod($t).Invoke($null,@($op));$k.Wait();$k.Result}
$sy=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$e=[char]0xE9;$a=[char]0xE1;$o=[char]0xF3;$i=[char]0xED;$at=[char]0xE3;$c=[char]0xE7
$fr=@(@('Daniel','tio',"Relaxa! Isso $e s$o mar$e alta!",'-12%','-10%'),@('Daniel','pega',"Pega ladr${at}o! Pega!",'+18%','+14%'),@('Daniel','mao',"Pol${i}cia! M${at}o na cabe${c}a!",'+12%','-4%'),@('Maria','defesa',"Aten${c}${at}o! Alerta da Defesa Civil. Risco de tsunami. Procure um local alto.",'+6%','0%'))
foreach($f in $fr){ $v=[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices|?{$_.Language -eq 'pt-BR' -and $_.DisplayName -match $f[0]}|select -First 1; $sy.Voice=$v
 $x="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='pt-BR'><prosody rate='$($f[3])' pitch='$($f[4])' volume='x-loud'>$($f[2])</prosody></speak>"
 $st=Esp ($sy.SynthesizeSsmlToStreamAsync($x)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]); $rd=New-Object Windows.Storage.Streams.DataReader($st.GetInputStreamAt(0)); [void](Esp ($rd.LoadAsync([uint32]$st.Size)) ([uint32])); $b=New-Object byte[] $st.Size; $rd.ReadBytes($b); [IO.File]::WriteAllBytes("$pasta\$($f[1]).wav",$b); "$($f[1]) $($v.DisplayName) $($st.Size)" }
