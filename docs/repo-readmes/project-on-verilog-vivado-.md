# Digital Systems & FPGA Projects (Verilog / Vivado)

A collection of synthesizable Verilog-2001 modules, FSM controllers, arithmetic units, and memory blocks developed while learning RTL design and FPGA workflows (Xilinx Vivado).

## Featured Subsystem: 4×4 Matrix Keypad Controller (`verilog_code/keypad_controller/`)

A modular, single-clock-domain keypad subsystem targeting 50 MHz FPGA boards (such as Basys 3):

| File | Description |
| :--- | :--- |
| `keypad_top.v` | Board-level wrapper connecting reset sync, tick generators, controller, decoder, FIFO, 4-digit history, and 7-segment driver |
| `keypad_controller.v` | Strict Verilog-2001 8-state one-hot Moore FSM with parallel nibble illegal-state recovery, 2-FF row synchronizer, single-key validation, debounce, and round-robin column resume |
| `reset_sync.v` | Two-flip-flop async-assert, sync-deassert active-low reset bridge (`ASYNC_REG = "TRUE"`) |
| `tick_gen.v` | Synchronous single-cycle clock-enable generator (avoids derived clocks) |
| `key_decoder.v` | Combinational LUT mapping `{col, row}` codes to hex (`0–F`) and ASCII |
| `key_fifo.v` | Parameterized synchronous First-Word Fall-Through (FWFT) power-of-two FIFO |
| `seg7_driver.v` | Multiplexed 4-digit hex 7-segment display driver |

## Core Digital Design Modules (`verilog_code/`)

| File | Module(s) | Summary |
| :--- | :--- | :--- |
| `Elevator.v` | `elevator_controller` | 8-floor (`0–7`) FSM (`IDLE`, `MOVING_UP`, `MOVING_DOWN`, `ARRIVED`) |
| `round_robin_arbiter.v` | `round_robin_arbiter` | Parameterized `N`-requestor round-robin arbiter with circular masking |
| `alu_1.v` | `alu_advanced` | Parameterized 32-bit ALU with `CarryOut`, `Zero`, `Negative`, `Overflow` flags |
| `ram.v` | `advanced_ram` | Parameterized dual-port synchronous RAM with optional `$readmemh` initialization |
| `Alu.v` | `alu_gate_1bit`, `alu_dataflow` | 1-bit gate-level ALU mux + 4-bit dataflow ALU |
| `Adder.v` | `adder_gate`, `adder_data` | Gate-level and dataflow full adders |
| `Subtractor.v` | `Sub_gate`, `Sub_data` | Gate-level and dataflow full subtractors |
| `my_udp.v` | `full_adder_sum`, `full_adder_carry` | Verilog User-Defined Primitives |
| `user.v` | `alu_4bit` | Structural 4-bit ALU built using the custom UDPs |

## Suggested Next Additions
- Add self-checking Verilog/SystemVerilog testbenches under `tb/`
- Add Vivado simulation waveform screenshots & XDC constraints for your target board
- Add an MIT license and GitHub topics (`verilog`, `fpga`, `vivado`, `rtl-design`, `fsm`)
